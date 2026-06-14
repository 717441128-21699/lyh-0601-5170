import { Router, type Request, type Response } from 'express';
import { UserService } from '../services/UserService.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  authMiddleware,
  requireRole('national', 'provincial'),
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const users = await UserService.getAll();
      res.json(users);
    } catch (err) {
      res.status(500).json({ error: '获取用户列表失败' });
    }
  }
);

router.post(
  '/',
  authMiddleware,
  requireRole('national', 'provincial'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { username, name, role, region, regionCode } = req.body;
      if (!username || !name || !role || !region || !regionCode) {
        res.status(400).json({ error: '请填写完整信息' });
        return;
      }
      const user = await UserService.create({ username, name, role, region, regionCode });
      res.json(user);
    } catch (err) {
      res.status(500).json({ error: '创建用户失败' });
    }
  }
);

router.put(
  '/:id',
  authMiddleware,
  requireRole('national', 'provincial'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await UserService.update(req.params.id, req.body);
      if (!result) {
        res.status(404).json({ error: '用户不存在' });
        return;
      }
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: '更新用户失败' });
    }
  }
);

router.delete(
  '/:id',
  authMiddleware,
  requireRole('national', 'provincial'),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const success = await UserService.delete(req.params.id);
      if (!success) {
        res.status(404).json({ error: '用户不存在' });
        return;
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: '删除用户失败' });
    }
  }
);

export default router;
