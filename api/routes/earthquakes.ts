import { Router, type Request, type Response } from 'express';
import { EarthquakeService } from '../services/EarthquakeService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/recent', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 100;
    const earthquakes = await EarthquakeService.getRecent(days, limit);
    res.json(earthquakes);
  } catch (err) {
    res.status(500).json({ error: '获取地震列表失败' });
  }
});

router.get('/heatmap', authMiddleware, async (_req: Request, res: Response): Promise<void> => {
  try {
    const heatmap = await EarthquakeService.getHeatmapData();
    res.json(heatmap);
  } catch (err) {
    res.status(500).json({ error: '获取热力图数据失败' });
  }
});

router.get('/energy/timeline', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;
    const timeline = await EarthquakeService.getEnergyTimeline(days);
    res.json(timeline);
  } catch (err) {
    res.status(500).json({ error: '获取能量时间线失败' });
  }
});

router.get('/waveform/:stationId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const days = req.query.days ? parseInt(req.query.days as string, 10) : 7;
    const waveform = await EarthquakeService.getWaveform(req.params.stationId, days);
    res.json(waveform);
  } catch (err) {
    res.status(500).json({ error: '获取波形数据失败' });
  }
});

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const earthquake = await EarthquakeService.getById(req.params.id);
    if (!earthquake) {
      res.status(404).json({ error: '地震事件不存在' });
      return;
    }
    res.json(earthquake);
  } catch (err) {
    res.status(500).json({ error: '获取地震详情失败' });
  }
});

export default router;
