import { Router, type Request, type Response } from 'express';
import { HistoryAnalysisService } from '../services/HistoryAnalysisService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/upload', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { filename, data } = req.body;
    if (!filename) {
      res.status(400).json({ error: '请提供文件名' });
      return;
    }
    const result = await HistoryAnalysisService.uploadExcel(filename, data);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: '文件上传处理失败' });
  }
});

router.get(
  '/aftershock/:uploadId',
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const data = await HistoryAnalysisService.getAftershocks(req.params.uploadId);
      if (!data) {
        res.status(404).json({ error: '未找到分析任务' });
        return;
      }
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: '获取余震分析结果失败' });
    }
  }
);

router.get(
  '/prediction/:uploadId',
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const data = await HistoryAnalysisService.getPredictions(req.params.uploadId);
      if (!data) {
        res.status(404).json({ error: '未找到分析任务' });
        return;
      }
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: '获取概率预测结果失败' });
    }
  }
);

router.get(
  '/observation-plan/:uploadId',
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const data = await HistoryAnalysisService.getObservationPlan(req.params.uploadId);
      if (!data) {
        res.status(404).json({ error: '未找到分析任务' });
        return;
      }
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: '获取观测方案失败' });
    }
  }
);

export default router;
