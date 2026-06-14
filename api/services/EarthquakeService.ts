import {
  generateEarthquakes,
  generateHeatmapData,
  generateFaultRanking,
  generateWaveformData,
  generateEnergyTimeline,
} from '../data/mockData.js';

const earthquakes = generateEarthquakes(150);

export class EarthquakeService {
  static async getRecent(days = 30, limit = 100) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return earthquakes
      .filter((e) => new Date(e.time) >= cutoff)
      .slice(0, limit);
  }

  static async getByRegion(regionCode: string, days = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return earthquakes.filter(
      (e) => e.regionCode.startsWith(regionCode.slice(0, 2)) && new Date(e.time) >= cutoff
    );
  }

  static async getHeatmapData() {
    return generateHeatmapData(120);
  }

  static async getFaultRanking() {
    return generateFaultRanking();
  }

  static async getWaveform(stationId: string, days = 7) {
    return generateWaveformData(stationId, days);
  }

  static async getEnergyTimeline(days = 30) {
    return generateEnergyTimeline(days);
  }

  static async getById(id: string) {
    return earthquakes.find((e) => e.id === id) || null;
  }
}
