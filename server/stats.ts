import { Express } from 'express';
import si from 'systeminformation';

export function setupStatsRoutes(app: Express) {
  app.get('/api/stats', async (req, res) => {
    try {
      const cpu = await si.currentLoad();
      const mem = await si.mem();
      const disk = await si.fsSize();

      res.json({
        cpu: cpu.currentLoad,
        memory: {
          total: mem.total,
          used: mem.active,
          free: mem.available
        },
        disk: disk.map(d => ({
          fs: d.fs,
          size: d.size,
          used: d.used,
          use: d.use
        }))
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });
}
