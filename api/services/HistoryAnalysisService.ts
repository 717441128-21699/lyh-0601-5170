import {
  generateAftershockData,
  generatePredictionResults,
  generateObservationPlan,
} from '../data/mockData.js';
import type { AftershockPoint, PredictionResult, ObservationPlan } from '../../shared/types.js';

const uploadSessions = new Map<
  string,
  {
    aftershocks: AftershockPoint[];
    predictions: PredictionResult[];
    plan: ObservationPlan;
    filename: string;
  }
>();

export class HistoryAnalysisService {
  static async uploadExcel(filename: string, _data: unknown) {
    const uploadId = `upload_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    uploadSessions.set(uploadId, {
      aftershocks: generateAftershockData(),
      predictions: generatePredictionResults(),
      plan: generateObservationPlan(),
      filename,
    });
    return {
      uploadId,
      filename,
      totalRecords: Math.floor(500 + Math.random() * 1500),
      mainShockMagnitude: 6.8,
      aftershockCount: Math.floor(80 + Math.random() * 200),
    };
  }

  static async getAftershocks(uploadId: string) {
    return uploadSessions.get(uploadId)?.aftershocks || null;
  }

  static async getPredictions(uploadId: string) {
    return uploadSessions.get(uploadId)?.predictions || null;
  }

  static async getObservationPlan(uploadId: string) {
    return uploadSessions.get(uploadId)?.plan || null;
  }
}
