import { Express } from 'express';
import fs from 'fs';
import path from 'path';

const SETTINGS_FILE = path.join(process.cwd(), 'settings.json');

const defaultSettings = {
  ram: '2G',
  jarPath: 'paper.jar',
  backupInterval: 24, // hours
};

export function setupSettingsRoutes(app: Express) {
  if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaultSettings, null, 2));
  }

  app.get('/api/settings', (req, res) => {
    try {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf-8');
      res.json(JSON.parse(data));
    } catch (err) {
      res.json(defaultSettings);
    }
  });

  app.post('/api/settings', (req, res) => {
    try {
      const current = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf-8'));
      const updated = { ...current, ...req.body };
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(updated, null, 2));
      
      // Update env vars for current process
      if (updated.ram) process.env.MC_RAM = updated.ram;
      if (updated.jarPath) process.env.MC_JAR = updated.jarPath;
      
      res.json({ success: true, settings: updated });
    } catch (err) {
      res.status(500).json({ error: 'Failed to save settings' });
    }
  });
}
