import { MOCK_USERS } from '../data/mockData.js';
import type { User, UserRole } from '../../shared/types.js';

let users = [...MOCK_USERS];

export class UserService {
  static async getAll() {
    return users.map(({ ...u }) => ({ ...u }));
  }

  static async getById(id: string) {
    return users.find((u) => u.id === id) || null;
  }

  static async create(data: {
    username: string;
    name: string;
    role: UserRole;
    region: string;
    regionCode: string;
  }) {
    const id = `user_${Date.now()}`;
    const newUser: User = { id, ...data };
    users.push(newUser);
    return newUser;
  }

  static async update(
    id: string,
    data: Partial<{ name: string; role: UserRole; region: string; regionCode: string }>
  ) {
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...data };
    return users[idx];
  }

  static async delete(id: string) {
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    users.splice(idx, 1);
    return true;
  }
}
