import { Router, type Request, type Response } from 'express';
import { AuthService } from '../services/AuthService.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ error: '请输入用户名和密码' });
      return;
    }
    const result = await AuthService.login(username, password);
    if (!result) {
      res.status(401).json({ error: '用户名或密码错误' });
      return;
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: '登录失败' });
  }
});

router.get('/me', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  if (req.user) {
    res.json(req.user);
  } else {
    res.status(401).json({ error: '未认证' });
  }
});

router.post('/logout', async (_req: Request, res: Response): Promise<void> => {
  res.json({ success: true });
});

export default router;
