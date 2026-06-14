import { Router, type Request, type Response } from 'express';
import { WarningService, DataflowService } from '../services/WarningService.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: '未认证' });
      return;
    }
    const status = req.query.status as string | undefined;
    const warnings = await WarningService.getAll(req.user, status);
    res.json(warnings);
  } catch (err) {
    res.status(500).json({ error: '获取预警列表失败' });
  }
});

router.get('/:id', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const warning = await WarningService.getById(req.params.id);
    if (!warning) {
      res.status(404).json({ error: '预警不存在' });
      return;
    }
    res.json(warning);
  } catch (err) {
    res.status(500).json({ error: '获取预警详情失败' });
  }
});

router.post('/:id/approve', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: '未认证' });
      return;
    }
    const { comment = '' } = req.body;
    const result = await WarningService.approve(req.params.id, req.user, comment);
    if (!result) {
      res.status(400).json({ error: '审批操作失败' });
      return;
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: '审批失败' });
  }
});

router.post('/:id/reject', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: '未认证' });
      return;
    }
    const { comment = '' } = req.body;
    const result = await WarningService.reject(req.params.id, req.user, comment);
    if (!result) {
      res.status(400).json({ error: '驳回操作失败' });
      return;
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: '驳回失败' });
  }
});

router.post(
  '/:id/publish',
  authMiddleware,
  requireRole('national'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: '未认证' });
        return;
      }
      const { comment = '' } = req.body;
      const result = await WarningService.publish(req.params.id, req.user, comment);
      if (!result) {
        res.status(400).json({ error: '发布操作失败' });
        return;
      }
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: '发布失败' });
    }
  }
);

router.get(
  '/dataflow/status',
  authMiddleware,
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const status = await DataflowService.getStatus();
      res.json(status);
    } catch (err) {
      res.status(500).json({ error: '获取数据流状态失败' });
    }
  }
);

export default router;
