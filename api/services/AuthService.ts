import { MOCK_USERS } from '../data/mockData.js';
import { generateToken } from '../middleware/auth.js';

export class AuthService {
  static async login(username: string, password: string) {
    const user = MOCK_USERS.find((u) => u.username === username);
    if (!user) return null;
    if (password !== '123456') return null;
    const token = generateToken(user.id);
    return { token, user };
  }

  static async getUserById(userId: string) {
    return MOCK_USERS.find((u) => u.id === userId) || null;
  }

  static async getUserByUsername(username: string) {
    return MOCK_USERS.find((u) => u.username === username) || null;
  }
}
