import { generateWarnings, generateDataflowStatus, MOCK_USERS } from '../data/mockData.js';
import type { Warning, User, WarningStatus, UserRole } from '../../shared/types.js';

let warnings = generateWarnings();
const dataflowStatus = generateDataflowStatus();

export class WarningService {
  static async getAll(user: User, status?: string) {
    let result = warnings;
    if (status) {
      result = result.filter((w) => w.status === status);
    }
    if (user.role !== 'national') {
      result = result.filter((w) => w.regionCode.startsWith(user.regionCode.slice(0, 2)));
    }
    return result;
  }

  static async getById(id: string) {
    return warnings.find((w) => w.id === id) || null;
  }

  static async approve(id: string, user: User, comment: string) {
    const warning = warnings.find((w) => w.id === id);
    if (!warning) return null;

    const nextStatusMap: Record<WarningStatus, WarningStatus | null> = {
      pending_station: 'pending_provincial',
      pending_provincial: 'pending_national',
      pending_national: 'approved',
      approved: null,
      rejected: null,
      published: null,
    };

    const nextStatus = nextStatusMap[warning.status];
    if (!nextStatus) return null;

    warning.approvalHistory.push({
      id: `appr_${Date.now()}`,
      warningId: id,
      userId: user.id,
      userName: user.name,
      role: user.role as UserRole,
      action: 'approve',
      comment,
      timestamp: new Date().toISOString(),
    });

    warning.status = nextStatus;
    return warning;
  }

  static async reject(id: string, user: User, comment: string) {
    const warning = warnings.find((w) => w.id === id);
    if (!warning) return null;

    warning.approvalHistory.push({
      id: `appr_${Date.now()}`,
      warningId: id,
      userId: user.id,
      userName: user.name,
      role: user.role as UserRole,
      action: 'reject',
      comment,
      timestamp: new Date().toISOString(),
    });

    warning.status = 'rejected';
    return warning;
  }

  static async publish(id: string, user: User, comment: string) {
    const warning = warnings.find((w) => w.id === id);
    if (!warning) return null;
    if (warning.status !== 'approved') return null;
    if (user.role !== 'national') return null;

    warning.approvalHistory.push({
      id: `appr_${Date.now()}`,
      warningId: id,
      userId: user.id,
      userName: user.name,
      role: user.role as UserRole,
      action: 'approve',
      comment,
      timestamp: new Date().toISOString(),
    });

    warning.status = 'published';
    return warning;
  }
}

export class DataflowService {
  static async getStatus() {
    return dataflowStatus.map((d) => ({
      ...d,
      lastUpdate: new Date(Date.now() - Math.random() * 5 * 60 * 1000).toISOString(),
      latency: Math.floor(50 + Math.random() * 1950),
    }));
  }
}

export { MOCK_USERS };
