import { generateWeeklyReports } from '../data/mockData.js';

const reports = generateWeeklyReports();

export class ReportService {
  static async getAll() {
    return reports.map(({ id, weekNumber, year, startDate, endDate }) => ({
      id,
      weekNumber,
      year,
      startDate,
      endDate,
      title: `${year}年第${weekNumber}周地震趋势诊断报告`,
    }));
  }

  static async getById(id: string) {
    return reports.find((r) => r.id === id) || null;
  }

  static async getLatest() {
    return reports[0] || null;
  }
}
