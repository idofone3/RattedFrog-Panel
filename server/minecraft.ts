import { Express } from 'express';
import { Server, Socket } from 'socket.io';
import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';

let mcProcess: ChildProcess | null = null;
let serverStatus: 'offline' | 'starting' | 'online' | 'stopping' = 'offline';
let players: string[] = [];
let tps = '20.0';

const SERVER_DIR = path.join(process.cwd(), 'minecraft_server');

export function setupMinecraftServer(app: Express, io: Server) {
  // Ensure server directory exists
  if (!fs.existsSync(SERVER_DIR)) {
    fs.mkdirSync(SERVER_DIR, { recursive: true });
  }

  io.on('connection', (socket: Socket) => {
    socket.emit('status', serverStatus);
    socket.emit('players', players);
    socket.emit('tps', tps);

    socket.on('command', (cmd: string) => {
      if (mcProcess && mcProcess.stdin) {
        mcProcess.stdin.write(cmd + '\n');
        io.emit('console', `> ${cmd}\n`);
      }
    });
  });

  app.get('/api/server/status', (req, res) => {
    res.json({ status: serverStatus, players, tps });
  });

  app.post('/api/server/start', (req, res) => {
    if (serverStatus !== 'offline') {
      return res.status(400).json({ error: 'Server is already running or starting' });
    }

    const ram = process.env.MC_RAM || '2G';
    const jarPath = process.env.MC_JAR || 'paper.jar';

    if (!fs.existsSync(path.join(SERVER_DIR, jarPath))) {
      return res.status(400).json({ error: `Server jar not found: ${jarPath}. Please upload it to the minecraft_server directory.` });
    }

    serverStatus = 'starting';
    io.emit('status', serverStatus);
    io.emit('console', `Starting server with ${ram} RAM using ${jarPath}...\n`);

    mcProcess = spawn('java', [`-Xms${ram}`, `-Xmx${ram}`, '-jar', jarPath, 'nogui'], {
      cwd: SERVER_DIR,
    });

    mcProcess.stdout?.on('data', (data) => {
      const output = data.toString();
      io.emit('console', output);
      
      // Parse output for status, players, tps
      if (output.includes('Done (') && output.includes('For help, type "help"')) {
        serverStatus = 'online';
        io.emit('status', serverStatus);
      }
      
      const joinMatch = output.match(/\[.*\] \[Server thread\/INFO\]: (.*) joined the game/);
      if (joinMatch) {
        players.push(joinMatch[1]);
        io.emit('players', players);
      }

      const leaveMatch = output.match(/\[.*\] \[Server thread\/INFO\]: (.*) left the game/);
      if (leaveMatch) {
        players = players.filter(p => p !== leaveMatch[1]);
        io.emit('players', players);
      }
    });

    mcProcess.stderr?.on('data', (data) => {
      io.emit('console', data.toString());
    });

    mcProcess.on('close', (code) => {
      serverStatus = 'offline';
      players = [];
      io.emit('status', serverStatus);
      io.emit('players', players);
      io.emit('console', `Server stopped with exit code ${code}\n`);
      mcProcess = null;
    });

    res.json({ message: 'Server starting' });
  });

  app.post('/api/server/stop', (req, res) => {
    if (serverStatus === 'offline' || !mcProcess) {
      return res.status(400).json({ error: 'Server is not running' });
    }

    serverStatus = 'stopping';
    io.emit('status', serverStatus);
    mcProcess.stdin?.write('stop\n');
    res.json({ message: 'Server stopping' });
  });

  app.post('/api/server/restart', (req, res) => {
    if (serverStatus === 'offline' || !mcProcess) {
      return res.status(400).json({ error: 'Server is not running' });
    }

    serverStatus = 'stopping';
    io.emit('status', serverStatus);
    mcProcess.stdin?.write('stop\n');
    
    // Wait for it to stop then start
    const checkInterval = setInterval(() => {
      if (serverStatus === 'offline') {
        clearInterval(checkInterval);
        // Start again
        fetch(`http://localhost:${process.env.PORT || 3000}/api/server/start`, {
          method: 'POST',
          headers: { 'Authorization': req.headers.authorization || '' }
        });
      }
    }, 1000);

    res.json({ message: 'Server restarting' });
  });
}
