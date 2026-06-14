export type UserRole = 'national' | 'provincial' | 'municipal' | 'station';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  region: string;
  regionCode: string;
}

export type StationType = 'waveform' | 'gps' | 'stress' | 'water_level';
export type StationStatus = 'online' | 'offline' | 'warning';

export interface Station {
  id: string;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  region: string;
  regionCode: string;
  types: StationType[];
  status: StationStatus;
  lastUpdate: string;
}

export interface Earthquake {
  id: string;
  time: string;
  latitude: number;
  longitude: number;
  magnitude: number;
  depth: number;
  region: string;
  regionCode: string;
  location: string;
  energy: number;
}

export interface HeatmapPoint {
  latitude: number;
  longitude: number;
  intensity: number;
  magnitude: number;
  region: string;
}

export interface FaultRanking {
  id: string;
  name: string;
  region: string;
  activityIndex: number;
  lockLevel: number;
  shortTermProbability: number;
  trend: 'up' | 'down' | 'stable';
}

export interface WaveformPoint {
  timestamp: string;
  value: number;
  stationId: string;
}

export interface EnergyTimelinePoint {
  timestamp: string;
  energy: number;
  magnitude: number;
  region: string;
}

export type WarningType = 'activity' | 'stress';
export type WarningLevel = 1 | 2 | 3;
export type WarningStatus =
  | 'pending_station'
  | 'pending_provincial'
  | 'pending_national'
  | 'approved'
  | 'rejected'
  | 'published';

export interface ApprovalRecord {
  id: string;
  warningId: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: 'approve' | 'reject';
  comment: string;
  timestamp: string;
}

export interface Warning {
  id: string;
  type: WarningType;
  level: WarningLevel;
  region: string;
  regionCode: string;
  description: string;
  triggerValue: number;
  threshold: number;
  status: WarningStatus;
  createdAt: string;
  approvalHistory: ApprovalRecord[];
}

export interface DataflowStatus {
  id: string;
  name: string;
  type: StationType;
  connected: boolean;
  latency: number;
  recordsPerMinute: number;
  quality: number;
  lastUpdate: string;
}

export interface AftershockPoint {
  time: string;
  magnitude: number;
  depth: number;
  distance: number;
  type: 'main' | 'aftershock' | 'foreshock';
}

export interface PredictionResult {
  timeWindow: string;
  probability: number;
  magnitudeRange: string;
  confidence: number;
  threshold: number;
  exceeded: boolean;
}

export interface ObservationPlan {
  id: string;
  title: string;
  stations: Array<{
    name: string;
    type: string;
    action: 'deploy' | 'enhance' | 'maintain';
    priority: 'high' | 'medium' | 'low';
  }>;
  duration: string;
  estimatedCost: string;
  justification: string;
}

export interface WeeklyReport {
  id: string;
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  activityIndex: {
    current: number;
    lastWeek: number;
    lastYear: number;
    momChange: number;
    yoyChange: number;
  };
  energyDistribution: Array<{ region: string; energy: number; percentage: number }>;
  anomalies: Array<{
    id: string;
    type: string;
    description: string;
    level: 'low' | 'medium' | 'high';
    region: string;
  }>;
  recommendations: string[];
  earthquakeCount: {
    current: number;
    lastWeek: number;
    change: number;
  };
  maxMagnitude: {
    value: number;
    region: string;
    time: string;
  };
}
