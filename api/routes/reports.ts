import { Router, type Request, type Response } from 'express';
import { ReportService } from '../services/ReportService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (_req: Request, res: Response): Promise<void> => {
  try {
    const reports = await ReportService.getAll();
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: '获取周报列表失败' });
  }
});

router.get('/latest', authMiddleware, async (_req: Request, res: Response): Promise<void> => {
  try {
    const report = await ReportService.getLatest();
    if (!report) {
      res.status(404).json({ error: '暂无周报' });
      return;
    }
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: '获取最新周报失败' });
  }
});

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const report = await ReportService.getById(req.params.id);
    if (!report) {
      res.status(404).json({ error: '周报不存在' });
      return;
    }
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: '获取周报详情失败' });
  }
});

export default router;
