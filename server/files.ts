import { Express } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

const SERVER_DIR = path.join(process.cwd(), 'minecraft_server');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = req.query.dir as string || '';
    const targetPath = path.join(SERVER_DIR, dir);
    if (!targetPath.startsWith(SERVER_DIR)) {
      return cb(new Error('Access denied'), '');
    }
    if (!fs.existsSync(targetPath)) {
      fs.mkdirSync(targetPath, { recursive: true });
    }
    cb(null, targetPath);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

export function setupFileRoutes(app: Express) {
  // Ensure server directory exists
  if (!fs.existsSync(SERVER_DIR)) {
    fs.mkdirSync(SERVER_DIR, { recursive: true });
  }

  app.get('/api/files', (req, res) => {
    const dir = req.query.dir as string || '';
    const targetPath = path.join(SERVER_DIR, dir);

    if (!targetPath.startsWith(SERVER_DIR)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: 'Directory not found' });
    }

    const files = fs.readdirSync(targetPath).map(file => {
      const filePath = path.join(targetPath, file);
      const stat = fs.statSync(filePath);
      return {
        name: file,
        isDirectory: stat.isDirectory(),
        size: stat.size,
        modifiedAt: stat.mtime
      };
    });

    res.json(files);
  });

  app.get('/api/files/read', (req, res) => {
    const file = req.query.file as string;
    if (!file) return res.status(400).json({ error: 'File path required' });

    const targetPath = path.join(SERVER_DIR, file);
    if (!targetPath.startsWith(SERVER_DIR)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    const content = fs.readFileSync(targetPath, 'utf-8');
    res.json({ content });
  });

  app.get('/api/files/download', (req, res) => {
    const file = req.query.file as string;
    if (!file) return res.status(400).json({ error: 'File path required' });

    const targetPath = path.join(SERVER_DIR, file);
    if (!targetPath.startsWith(SERVER_DIR)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.download(targetPath);
  });

  app.post('/api/files/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    res.json({ success: true, filename: req.file.filename });
  });

  app.post('/api/files/write', (req, res) => {
    const { file, content } = req.body;
    if (!file || content === undefined) return res.status(400).json({ error: 'File path and content required' });

    const targetPath = path.join(SERVER_DIR, file);
    if (!targetPath.startsWith(SERVER_DIR)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    fs.writeFileSync(targetPath, content, 'utf-8');
    res.json({ success: true });
  });

  app.delete('/api/files/delete', (req, res) => {
    const file = req.query.file as string;
    if (!file) return res.status(400).json({ error: 'File path required' });

    const targetPath = path.join(SERVER_DIR, file);
    if (!targetPath.startsWith(SERVER_DIR)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (fs.statSync(targetPath).isDirectory()) {
      fs.rmSync(targetPath, { recursive: true, force: true });
    } else {
      fs.unlinkSync(targetPath);
    }

    res.json({ success: true });
  });
}
