import { Router, type Request, type Response } from 'express';
import { EarthquakeService } from '../services/EarthquakeService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/ranking', authMiddleware, async (_req: Request, res: Response): Promise<void> => {
  try {
    const ranking = await EarthquakeService.getFaultRanking();
    res.json(ranking);
  } catch (err) {
    res.status(500).json({ error: '获取断层排名失败' });
  }
});

export default router;
