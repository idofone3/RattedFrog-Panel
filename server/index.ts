import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupAuthRoutes, verifyToken } from './auth.js';
import { setupMinecraftServer } from './minecraft.js';
import { setupFileRoutes } from './files.js';
import { setupBackupRoutes } from './backups.js';
import { setupStatsRoutes } from './stats.js';
import { setupSettingsRoutes } from './settings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  app.use(cors());
  app.use(express.json());

  // Setup API Routes
  setupAuthRoutes(app);
  
  // Protected routes middleware
  app.use('/api', (req, res, next) => {
    if (req.path.startsWith('/auth')) return next();
    const token = req.headers.authorization?.split(' ')[1] || req.query.token as string;
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      const decoded = verifyToken(token);
      (req as any).user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  });

  setupMinecraftServer(app, io);
  setupFileRoutes(app);
  setupBackupRoutes(app);
  setupStatsRoutes(app);
  setupSettingsRoutes(app);

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, () => {
    console.log(`RattedFrog Panel running on port ${PORT}`);
  });
}

startServer().catch(console.error);
