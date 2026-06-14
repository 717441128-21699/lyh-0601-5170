import { Router, type Request, type Response } from 'express';
import { StationService } from '../services/StationService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: '未认证' });
      return;
    }
    const stations = await StationService.getAll(req.user);
    res.json(stations);
  } catch (err) {
    res.status(500).json({ error: '获取台站列表失败' });
  }
});

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const station = await StationService.getById(req.params.id);
    if (!station) {
      res.status(404).json({ error: '台站不存在' });
      return;
    }
    res.json(station);
  } catch (err) {
    res.status(500).json({ error: '获取台站详情失败' });
  }
});

export default router;
