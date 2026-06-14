import type {
  User,
  Station,
  Earthquake,
  HeatmapPoint,
  FaultRanking,
  WaveformPoint,
  EnergyTimelinePoint,
  Warning,
  DataflowStatus,
  AftershockPoint,
  PredictionResult,
  ObservationPlan,
  WeeklyReport,
  UserRole,
  StationType,
  StationStatus,
} from '../../shared/types';

function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomInRange(min, max + 1));
}

function randomChoice<T>(arr: T[]): T {
  return arr[randomInt(0, arr.length - 1)];
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${randomInt(1000, 9999)}`;
}

function formatDate(date: Date): string {
  return date.toISOString();
}

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function minutesAgo(minutes: number): Date {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutes);
  return d;
}

const CHINA_REGIONS = [
  { name: '四川省', code: '510000', latRange: [26, 34], lngRange: [97, 109] },
  { name: '云南省', code: '530000', latRange: [21, 29], lngRange: [97, 106] },
  { name: '新疆维吾尔自治区', code: '650000', latRange: [34, 49], lngRange: [73, 96] },
  { name: '西藏自治区', code: '540000', latRange: [26, 36], lngRange: [78, 99] },
  { name: '青海省', code: '630000', latRange: [31, 39], lngRange: [89, 103] },
  { name: '甘肃省', code: '620000', latRange: [32, 43], lngRange: [92, 109] },
  { name: '内蒙古自治区', code: '150000', latRange: [37, 53], lngRange: [97, 126] },
  { name: '河北省', code: '130000', latRange: [36, 43], lngRange: [113, 120] },
  { name: '山东省', code: '370000', latRange: [34, 39], lngRange: [114, 123] },
  { name: '辽宁省', code: '210000', latRange: [38, 44], lngRange: [118, 126] },
  { name: '吉林省', code: '220000', latRange: [40, 46], lngRange: [121, 132] },
  { name: '黑龙江省', code: '230000', latRange: [43, 54], lngRange: [121, 135] },
  { name: '陕西省', code: '610000', latRange: [31, 39], lngRange: [105, 111] },
  { name: '山西省', code: '140000', latRange: [34, 40], lngRange: [110, 115] },
  { name: '河南省', code: '410000', latRange: [31, 36], lngRange: [110, 117] },
  { name: '湖北省', code: '420000', latRange: [29, 33], lngRange: [108, 116] },
  { name: '湖南省', code: '430000', latRange: [24, 30], lngRange: [108, 114] },
  { name: '广东省', code: '440000', latRange: [20, 26], lngRange: [109, 118] },
  { name: '广西壮族自治区', code: '450000', latRange: [20, 26], lngRange: [104, 112] },
  { name: '福建省', code: '350000', latRange: [23, 28], lngRange: [115, 120] },
  { name: '浙江省', code: '330000', latRange: [27, 31], lngRange: [118, 123] },
  { name: '江苏省', code: '320000', latRange: [30, 35], lngRange: [116, 122] },
  { name: '安徽省', code: '340000', latRange: [29, 35], lngRange: [114, 119] },
  { name: '江西省', code: '360000', latRange: [24, 30], lngRange: [113, 118] },
  { name: '贵州省', code: '520000', latRange: [24, 29], lngRange: [103, 109] },
  { name: '重庆市', code: '500000', latRange: [28, 32], lngRange: [105, 110] },
  { name: '海南省', code: '460000', latRange: [18, 20], lngRange: [108, 111] },
  { name: '台湾省', code: '710000', latRange: [21, 25], lngRange: [120, 122] },
  { name: '北京市', code: '110000', latRange: [39, 41], lngRange: [115, 118] },
  { name: '天津市', code: '120000', latRange: [38, 40], lngRange: [116, 118] },
  { name: '上海市', code: '310000', latRange: [30, 32], lngRange: [120, 122] },
  { name: '宁夏回族自治区', code: '640000', latRange: [35, 39], lngRange: [104, 107] },
];

export const MOCK_USERS: User[] = [
  {
    id: 'user_national_001',
    username: 'admin',
    name: '张局长',
    role: 'national',
    region: '全国',
    regionCode: '000000',
  },
  {
    id: 'user_provincial_001',
    username: 'sichuan_admin',
    name: '李主任',
    role: 'provincial',
    region: '四川省',
    regionCode: '510000',
  },
  {
    id: 'user_provincial_002',
    username: 'yunnan_admin',
    name: '王主任',
    role: 'provincial',
    region: '云南省',
    regionCode: '530000',
  },
  {
    id: 'user_municipal_001',
    username: 'chengdu_admin',
    name: '赵科长',
    role: 'municipal',
    region: '成都市',
    regionCode: '510100',
  },
  {
    id: 'user_station_001',
    username: 'station_wenchuan',
    name: '陈值班员',
    role: 'station',
    region: '汶川县',
    regionCode: '513221',
  },
];

export function generateStations(count = 50): Station[] {
  const types: StationType[] = ['waveform', 'gps', 'stress', 'water_level'];
  const statuses: StationStatus[] = ['online', 'online', 'online', 'online', 'offline', 'warning'];
  const stations: Station[] = [];

  for (let i = 0; i < count; i++) {
    const region = randomChoice(CHINA_REGIONS);
    const numTypes = randomInt(1, 3);
    const stationTypes: StationType[] = [];
    for (let j = 0; j < numTypes; j++) {
      const t = randomChoice(types);
      if (!stationTypes.includes(t)) stationTypes.push(t);
    }

    stations.push({
      id: `station_${String(i + 1).padStart(3, '0')}`,
      name: `${region.name.slice(0, 2)}${randomInt(1, 99)}号台`,
      code: `CN${region.code.slice(0, 2)}${String(i + 1).padStart(4, '0')}`,
      latitude: randomInRange(region.latRange[0], region.latRange[1]),
      longitude: randomInRange(region.lngRange[0], region.lngRange[1]),
      region: region.name,
      regionCode: region.code,
      types: stationTypes,
      status: randomChoice(statuses),
      lastUpdate: formatDate(minutesAgo(randomInt(0, 60))),
    });
  }

  return stations;
}

export function generateEarthquakes(count = 100): Earthquake[] {
  const quakes: Earthquake[] = [];

  for (let i = 0; i < count; i++) {
    const region = randomChoice(CHINA_REGIONS);
    const days = randomInt(0, 30);
    const hours = randomInt(0, 23);
    const minutes = randomInt(0, 59);
    const d = daysAgo(days);
    d.setHours(hours, minutes, 0, 0);

    const magnitude = +randomInRange(1.5, 7.2).toFixed(1);
    const energy = Math.pow(10, 1.5 * magnitude + 4.8);

    quakes.push({
      id: `eq_${d.getTime()}_${i}`,
      time: formatDate(d),
      latitude: randomInRange(region.latRange[0], region.latRange[1]),
      longitude: randomInRange(region.lngRange[0], region.lngRange[1]),
      magnitude,
      depth: +randomInRange(5, 40).toFixed(1),
      region: region.name,
      regionCode: region.code,
      location: `${region.name}${randomChoice(['北部', '南部', '东部', '西部', '中部', '境内'])}`,
      energy,
    });
  }

  return quakes.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
}

export function generateHeatmapData(count = 80): HeatmapPoint[] {
  const points: HeatmapPoint[] = [];

  for (let i = 0; i < count; i++) {
    const region = randomChoice(CHINA_REGIONS);
    points.push({
      latitude: randomInRange(region.latRange[0], region.latRange[1]),
      longitude: randomInRange(region.lngRange[0], region.lngRange[1]),
      intensity: +randomInRange(0.3, 1).toFixed(2),
      magnitude: +randomInRange(1, 6).toFixed(1),
      region: region.name,
    });
  }

  return points;
}

const FAULT_NAMES = [
  '郯庐断裂带', '华北断块区', '龙门山断裂带', '鲜水河断裂带', '安宁河断裂带',
  '小江断裂带', '红河断裂带', '阿尔金断裂带', '祁连山断裂带', '海原断裂带',
  '六盘山断裂带', '天山断裂带', '昆仑山断裂带', '喜马拉雅断裂带', '台湾纵谷断裂带',
];

export function generateFaultRanking(): FaultRanking[] {
  return FAULT_NAMES.map((name, i) => {
    const region = randomChoice(CHINA_REGIONS);
    return {
      id: `fault_${String(i + 1).padStart(3, '0')}`,
      name,
      region: region.name,
      activityIndex: +randomInRange(20, 95).toFixed(1),
      lockLevel: +randomInRange(10, 90).toFixed(1),
      shortTermProbability: +randomInRange(0.05, 0.75).toFixed(3),
      trend: randomChoice<'up' | 'down' | 'stable'>(['up', 'down', 'stable']),
    };
  }).sort((a, b) => b.activityIndex - a.activityIndex);
}

export function generateWaveformData(stationId: string, days = 7): WaveformPoint[] {
  const points: WaveformPoint[] = [];
  const totalMinutes = days * 24 * 60;
  const interval = 30;

  for (let i = 0; i < totalMinutes; i += interval) {
    const d = minutesAgo(totalMinutes - i);
    const baseValue = Math.sin(i / 100) * 20;
    const noise = randomInRange(-15, 15);
    const spike = Math.random() > 0.98 ? randomInRange(50, 200) : 0;

    points.push({
      timestamp: formatDate(d),
      value: +(baseValue + noise + spike).toFixed(2),
      stationId,
    });
  }

  return points;
}

export function generateEnergyTimeline(days = 30): EnergyTimelinePoint[] {
  const points: EnergyTimelinePoint[] = [];

  for (let d = days; d >= 0; d--) {
    const date = daysAgo(d);
    const eventsPerDay = randomInt(0, 8);

    for (let e = 0; e < eventsPerDay; e++) {
      const eventDate = new Date(date);
      eventDate.setHours(randomInt(0, 23), randomInt(0, 59), 0, 0);

      const magnitude = +randomInRange(1.0, 5.5).toFixed(1);
      const region = randomChoice(CHINA_REGIONS);

      points.push({
        timestamp: formatDate(eventDate),
        energy: Math.pow(10, 1.5 * magnitude + 4.8),
        magnitude,
        region: region.name,
      });
    }
  }

  return points.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

export function generateWarnings(): Warning[] {
  const warningTypes: Array<'activity' | 'stress'> = ['activity', 'stress'];
  const statuses = [
    'pending_station', 'pending_station',
    'pending_provincial', 'pending_provincial',
    'pending_national',
    'approved', 'published', 'rejected',
  ] as const;

  const warnings: Warning[] = [];

  for (let i = 0; i < 8; i++) {
    const region = randomChoice(CHINA_REGIONS);
    const type = randomChoice(warningTypes);
    const status = randomChoice([...statuses]);
    const level = (randomInt(1, 3) as 1 | 2 | 3);
    const threshold = type === 'activity' ? 2.0 : 50;
    const triggerValue = type === 'activity'
      ? +(threshold + randomInRange(0.2, 1.5)).toFixed(2)
      : +(threshold + randomInRange(5, 40)).toFixed(1);

    const createdAt = daysAgo(randomInt(0, 3));
    createdAt.setHours(randomInt(8, 20), randomInt(0, 59), 0, 0);

    const approvalHistory = [];
    if (status !== 'pending_station') {
      approvalHistory.push({
        id: `appr_${i}_1`,
        warningId: `warn_${i}`,
        userId: MOCK_USERS[4].id,
        userName: MOCK_USERS[4].name,
        role: MOCK_USERS[4].role as UserRole,
        action: 'approve' as const,
        comment: '台站数据确认异常，建议升级处理',
        timestamp: formatDate(new Date(createdAt.getTime() + 30 * 60 * 1000)),
      });
    }
    if (status === 'pending_national' || status === 'approved' || status === 'published' || status === 'rejected') {
      approvalHistory.push({
        id: `appr_${i}_2`,
        warningId: `warn_${i}`,
        userId: MOCK_USERS[1].id,
        userName: MOCK_USERS[1].name,
        role: MOCK_USERS[1].role as UserRole,
        action: 'approve' as const,
        comment: '省局复核通过，数据支撑充分',
        timestamp: formatDate(new Date(createdAt.getTime() + 90 * 60 * 1000)),
      });
    }
    if (status === 'approved' || status === 'published') {
      approvalHistory.push({
        id: `appr_${i}_3`,
        warningId: `warn_${i}`,
        userId: MOCK_USERS[0].id,
        userName: MOCK_USERS[0].name,
        role: MOCK_USERS[0].role as UserRole,
        action: 'approve' as const,
        comment: '同意发布预警，启动应急响应',
        timestamp: formatDate(new Date(createdAt.getTime() + 180 * 60 * 1000)),
      });
    }
    if (status === 'rejected') {
      approvalHistory.push({
        id: `appr_${i}_3`,
        warningId: `warn_${i}`,
        userId: MOCK_USERS[0].id,
        userName: MOCK_USERS[0].name,
        role: MOCK_USERS[0].role as UserRole,
        action: 'reject' as const,
        comment: '数据可能存在设备异常，建议重新核实',
        timestamp: formatDate(new Date(createdAt.getTime() + 180 * 60 * 1000)),
      });
    }

    warnings.push({
      id: `warn_${i}`,
      type,
      level,
      region: region.name,
      regionCode: region.code,
      description: type === 'activity'
        ? `${region.name}区域地震活动指数连续${randomInt(3, 5)}天超过背景水平${(triggerValue / threshold).toFixed(1)}倍`
        : `${region.name}区域地应力突增${triggerValue}kPa，超过预警阈值`,
      triggerValue,
      threshold,
      status,
      createdAt: formatDate(createdAt),
      approvalHistory,
    });
  }

  return warnings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function generateDataflowStatus(): DataflowStatus[] {
  const dataflowNames = [
    { name: '宽频带波形数据', type: 'waveform' as StationType },
    { name: 'GPS形变数据', type: 'gps' as StationType },
    { name: '地应力数据', type: 'stress' as StationType },
    { name: '深井水位数据', type: 'water_level' as StationType },
  ];

  return dataflowNames.map((d, i) => ({
    id: `dataflow_${i}`,
    name: d.name,
    type: d.type,
    connected: Math.random() > 0.1,
    latency: randomInt(50, 2000),
    recordsPerMinute: randomInt(500, 5000),
    quality: +randomInRange(92, 99.9).toFixed(1),
    lastUpdate: formatDate(minutesAgo(randomInt(0, 5))),
  }));
}

export function generateAftershockData(): AftershockPoint[] {
  const points: AftershockPoint[] = [];
  const mainTime = daysAgo(5);
  mainTime.setHours(14, 28, 0, 0);

  points.push({
    time: formatDate(mainTime),
    magnitude: 6.8,
    depth: 12.5,
    distance: 0,
    type: 'main',
  });

  for (let d = 0; d <= 14; d++) {
    const events = Math.max(0, randomInt(0, Math.floor(20 / (d + 1))));
    for (let e = 0; e < events; e++) {
      const t = new Date(mainTime);
      t.setDate(t.getDate() + d);
      t.setHours(randomInt(0, 23), randomInt(0, 59), randomInt(0, 59), 0);

      const isForeshock = d < 0;
      points.push({
        time: formatDate(t),
        magnitude: +randomInRange(1.5, 5.2).toFixed(1),
        depth: +randomInRange(5, 25).toFixed(1),
        distance: +randomInRange(5, 80).toFixed(1),
        type: isForeshock ? 'foreshock' : 'aftershock',
      });
    }
  }

  return points.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
}

export function generatePredictionResults(): PredictionResult[] {
  return [
    {
      timeWindow: '未来24小时',
      probability: +randomInRange(0.65, 0.88).toFixed(3),
      magnitudeRange: 'M4.5 - M5.5',
      confidence: +randomInRange(0.72, 0.91).toFixed(2),
      threshold: 0.7,
      exceeded: true,
    },
    {
      timeWindow: '未来3天',
      probability: +randomInRange(0.75, 0.92).toFixed(3),
      magnitudeRange: 'M4.0 - M5.0',
      confidence: +randomInRange(0.80, 0.95).toFixed(2),
      threshold: 0.7,
      exceeded: true,
    },
    {
      timeWindow: '未来7天',
      probability: +randomInRange(0.55, 0.78).toFixed(3),
      magnitudeRange: 'M3.5 - M4.5',
      confidence: +randomInRange(0.68, 0.85).toFixed(2),
      threshold: 0.7,
      exceeded: false,
    },
  ];
}

export function generateObservationPlan(): ObservationPlan {
  return {
    id: generateId('plan'),
    title: '龙门山断裂带加密观测方案',
    stations: [
      { name: '汶川临时台阵', type: '宽频带地震仪', action: 'deploy', priority: 'high' },
      { name: '茂县应力观测站', type: '钻孔应力仪', action: 'enhance', priority: 'high' },
      { name: '北川GNSS观测网', type: 'GNSS接收机', action: 'deploy', priority: 'medium' },
      { name: '都江堰深井水位站', type: '水位传感器', action: 'maintain', priority: 'medium' },
      { name: '彭州地磁台', type: '磁通门磁力仪', action: 'enhance', priority: 'low' },
    ],
    duration: '3个月',
    estimatedCost: '约280万元',
    justification: '基于近期地震活动性异常升高及地应力突变特征，建议对龙门山断裂带中南段实施加密观测，重点监测微震活动时空演化及应力场变化特征。',
  };
}

export function generateWeeklyReports(): WeeklyReport[] {
  const reports: WeeklyReport[] = [];

  for (let w = 0; w < 8; w++) {
    const endDate = daysAgo(w * 7);
    const startDate = daysAgo(w * 7 + 6);
    const currentActivity = +randomInRange(35, 75).toFixed(1);

    const energyDist = CHINA_REGIONS.slice(0, 8).map((region, i) => ({
      region: region.name,
      energy: +(randomInRange(5, 30) * (8 - i)).toFixed(0),
      percentage: 0,
    }));
    const totalEnergy = energyDist.reduce((sum, r) => sum + r.energy, 0);
    energyDist.forEach((r) => {
      r.percentage = +((r.energy / totalEnergy) * 100).toFixed(1);
    });

    const numAnomalies = randomInt(2, 6);
    const anomalyTypes = ['地震活动性', '地应力异常', '水位异常', '形变异常', '地磁异常', '地电异常'];
    const anomalies = [];
    for (let a = 0; a < numAnomalies; a++) {
      const region = randomChoice(CHINA_REGIONS);
      anomalies.push({
        id: `anom_${w}_${a}`,
        type: randomChoice(anomalyTypes),
        description: `${region.name}${randomChoice(['监测到', '出现', '发现'])}${randomChoice(['显著', '轻微', '异常'])}变化`,
        level: randomChoice<'low' | 'medium' | 'high'>(['low', 'medium', 'high']),
        region: region.name,
      });
    }

    const year = endDate.getFullYear();
    const weekNumber = Math.ceil(((endDate.getTime() - new Date(year, 0, 1).getTime()) / 86400000 + 1) / 7);

    const maxMagRegion = randomChoice(CHINA_REGIONS);
    const maxMagTime = daysAgo(randomInt(0, 6));

    reports.push({
      id: `report_${year}_${weekNumber}`,
      weekNumber,
      year,
      startDate: formatDate(startDate).slice(0, 10),
      endDate: formatDate(endDate).slice(0, 10),
      activityIndex: {
        current: currentActivity,
        lastWeek: +(currentActivity + randomInRange(-8, 8)).toFixed(1),
        lastYear: +(currentActivity + randomInRange(-15, 15)).toFixed(1),
        momChange: +randomInRange(-12, 12).toFixed(1),
        yoyChange: +randomInRange(-18, 18).toFixed(1),
      },
      energyDistribution: energyDist,
      anomalies,
      recommendations: [
        `${randomChoice(CHINA_REGIONS).name}区域建议加强加密观测，关注微震活动变化`,
        `重点监测${randomChoice(FAULT_NAMES).slice(0, 8)}断裂带应力状态演化`,
        `建议开展${randomChoice(['应急流动观测', '跨断层水准测量', '地下流体观测'])}工作`,
        '完善应急响应预案，确保应急设备和人员处于待命状态',
      ].slice(0, randomInt(2, 4)),
      earthquakeCount: {
        current: randomInt(80, 350),
        lastWeek: randomInt(70, 320),
        change: +randomInRange(-25, 30).toFixed(1),
      },
      maxMagnitude: {
        value: +randomInRange(3.5, 5.8).toFixed(1),
        region: maxMagRegion.name,
        time: formatDate(maxMagTime),
      },
    });
  }

  return reports;
}
