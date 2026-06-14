import { generateStations } from '../data/mockData.js';
import type { User } from '../../shared/types.js';

const stations = generateStations(80);

export class StationService {
  static async getAll(user: User) {
    if (user.role === 'national') {
      return stations;
    }
    return stations.filter((s) => s.regionCode.startsWith(user.regionCode.slice(0, 2)));
  }

  static async getById(id: string) {
    return stations.find((s) => s.id === id) || null;
  }

  static async getByRegion(regionCode: string) {
    return stations.filter((s) => s.regionCode.startsWith(regionCode.slice(0, 2)));
  }
}
