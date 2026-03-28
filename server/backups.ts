import { Express } from 'express';
import fs from 'fs';
import path from 'path';
import archiver from 'archiver';

const BACKUP_DIR = path.join(process.cwd(), 'backups');
const SERVER_DIR = path.join(process.cwd(), 'minecraft_server');

export function setupBackupRoutes(app: Express) {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  app.get('/api/backups', (req, res) => {
    const files = fs.readdirSync(BACKUP_DIR).map(file => {
      const stat = fs.statSync(path.join(BACKUP_DIR, file));
      return {
        name: file,
        size: stat.size,
        createdAt: stat.birthtime
      };
    });
    res.json(files);
  });

  app.post('/api/backups/create', (req, res) => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupName = `backup-${timestamp}.zip`;
    const outputPath = path.join(BACKUP_DIR, backupName);

    const output = fs.createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      res.json({ success: true, file: backupName, size: archive.pointer() });
    });

    archive.on('error', (err) => {
      res.status(500).json({ error: err.message });
    });

    archive.pipe(output);
    archive.directory(SERVER_DIR, false);
    archive.finalize();
  });

  app.get('/api/backups/download', (req, res) => {
    const file = req.query.file as string;
    if (!file) return res.status(400).json({ error: 'File name required' });

    const targetPath = path.join(BACKUP_DIR, file);
    if (!targetPath.startsWith(BACKUP_DIR)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: 'Backup not found' });
    }

    res.download(targetPath);
  });

  app.delete('/api/backups/delete', (req, res) => {
    const file = req.query.file as string;
    if (!file) return res.status(400).json({ error: 'File name required' });

    const targetPath = path.join(BACKUP_DIR, file);
    if (!targetPath.startsWith(BACKUP_DIR)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Backup not found' });
    }
  });
}
