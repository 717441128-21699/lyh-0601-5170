import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Activity, Gauge, Droplets, Radio } from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { StatusBadge } from '../components/StatusBadge';
import { MultiStationWaveform, WaveformChart } from '../components/WaveformChart';
import { api } from '../utils/request';
import { formatDateTime, formatMagnitude, relativeTime, stationStatusLabel } from '../utils/format';
import { STATION_TYPE_LABELS } from '../utils/constants';
import type { Station, Earthquake, WaveformPoint, EnergyTimelinePoint } from '../../shared/types';
import { clsx } from 'clsx';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  Legend,
} from 'recharts';

const COLORS = ['#3B82F6', '#06B6D4', '#8B5CF6', '#48BB78', '#F6AD55', '#E53E3E', '#EC4899'];

export function EarthquakeDetail() {
  const { regionId } = useParams();
  const navigate = useNavigate();
  const region = decodeURIComponent(regionId || '四川省');

  const [stations, setStations] = useState<Station[]>([]);
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [waveformData, setWaveformData] = useState<Array<{ id: string; name: string; data: WaveformPoint[]; color: string }>>([]);
  const [energyTimeline, setEnergyTimeline] = useState<EnergyTimelinePoint[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [stationsData, quakesData, energy] = await Promise.all([
          api.get<Station[]>('/api/stations'),
          api.get<Earthquake[]>('/api/earthquakes/recent?days=30'),
          api.get<EnergyTimelinePoint[]>('/api/earthquakes/energy/timeline?days=30'),
        ]);

        const filteredStations = stationsData.filter((s) => s.region === region || s.regionCode.startsWith('51'));
        const filteredQuakes = quakesData.filter((q) => q.region === region || q.regionCode.startsWith('51'));
        const filteredEnergy = energy.filter((e) => e.region === region);

        setStations(filteredStations.slice(0, 6));
        setEarthquakes(filteredQuakes.slice(0, 20));
        setEnergyTimeline(filteredEnergy);

        if (filteredStations.length > 0) {
          setSelectedStation(filteredStations[0]);
          const wfPromises = filteredStations.slice(0, 4).map(async (s, idx) => {
            const data = await api.get<WaveformPoint[]>(`/api/earthquakes/waveform/${s.id}?days=7`);
            return { id: s.id, name: s.name, data, color: COLORS[idx % COLORS.length] };
          });
          const wfData = await Promise.all(wfPromises);
          setWaveformData(wfData);
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadData();
  }, [region]);

  const stressData = Array.from({ length: 50 }).map((_, i) => {
    const base = 120 + Math.sin(i / 5) * 30;
    const spike = i === 30 ? 80 : 0;
    return {
      time: `${Math.floor(i / 24)}天${i % 24}时`,
      stress: +(base + spike + Math.random() * 10).toFixed(1),
      threshold: 170,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg border border-seismic-border text-seismic-text-muted hover:text-seismic-text hover:border-seismic-blue transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-seismic-text flex items-center gap-2">
            <MapPin className="w-6 h-6 text-seismic-blue" />
            {region}地震监测详情
          </h1>
          <p className="text-sm text-seismic-text-muted mt-1">区域内台站数据与地震活动分析</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '监测台站', value: stations.length, icon: Radio, color: 'seismic-blue' },
          { label: '近30天地震', value: earthquakes.length, icon: Activity, color: 'seismic-cyan' },
          { label: '最大震级', value: earthquakes.length > 0 ? formatMagnitude(Math.max(...earthquakes.map((e) => e.magnitude))) : '-', icon: Gauge, color: 'seismic-orange' },
          { label: '在线台站', value: stations.filter((s) => s.status === 'online').length, icon: Droplets, color: 'seismic-green' },
        ].map((item) => (
          <DataCard key={item.label}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-seismic-text-muted">{item.label}</div>
                <div className={`mt-2 text-3xl font-bold font-mono text-${item.color}`}>{item.value}</div>
              </div>
              <div className={`p-3 rounded-xl bg-${item.color}/10`}>
                <item.icon className={`w-6 h-6 text-${item.color}`} />
              </div>
            </div>
          </DataCard>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <DataCard title="区域内监测台站" subtitle={`共 ${stations.length} 个台站`} icon={<Radio className="w-5 h-5" />}>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {stations.map((s) => (
              <div
                key={s.id}
                onClick={() => setSelectedStation(s)}
                className={clsx(
                  'p-3 rounded-lg border cursor-pointer transition-all',
                  selectedStation?.id === s.id
                    ? 'border-seismic-blue bg-seismic-blue/10'
                    : 'border-seismic-border/50 bg-seismic-bg-secondary/30 hover:border-seismic-blue/50'
                )}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-seismic-text">{s.name}</span>
                  <StatusBadge status={s.status} size="sm" />
                </div>
                <div className="text-xs text-seismic-text-muted font-mono">{s.code}</div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {s.types.map((t) => (
                    <span key={t} className="px-1.5 py-0.5 text-[10px] bg-seismic-blue/10 text-seismic-blue rounded">
                      {STATION_TYPE_LABELS[t]}
                    </span>
                  ))}
                </div>
                <div className="text-[10px] text-seismic-text-dim mt-1.5">{stationStatusLabel(s.status)} · {relativeTime(s.lastUpdate)}</div>
              </div>
            ))}
          </div>
        </DataCard>

        <div className="col-span-2 space-y-6">
          <DataCard title="多台站波形趋势对比" subtitle="近7天各台站波形数据" icon={<Activity className="w-5 h-5" />}>
            <MultiStationWaveform stations={waveformData} height={220} />
          </DataCard>

          {selectedStation && (
            <DataCard title={`${selectedStation.name} 波形详情`} subtitle={selectedStation.code} icon={<Activity className="w-5 h-5" />}>
              <WaveformChart
                data={waveformData.find((w) => w.id === selectedStation.id)?.data || []}
                height={180}
                color="#06B6D4"
              />
            </DataCard>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <DataCard title="地应力变化监测" subtitle="近50小时地应力数据" icon={<Gauge className="w-5 h-5 text-seismic-orange" />}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stressData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" vertical={false} />
                <XAxis dataKey="time" stroke="#64748B" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} interval={8} />
                <YAxis stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0F1F3A', border: '1px solid #1E3A5F', borderRadius: '6px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="stress" stroke="#F6AD55" strokeWidth={2} dot={false} name="地应力(kPa)" />
                <Line type="monotone" dataKey="threshold" stroke="#E53E3E" strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="预警阈值" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </DataCard>

        <DataCard title="能量释放时间线" subtitle="近30天地震能量分布" icon={<Activity className="w-5 h-5 text-seismic-purple" />}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                <XAxis
                  dataKey="timestamp"
                  name="时间"
                  stroke="#64748B"
                  tick={{ fontSize: 9, fill: '#64748B' }}
                  axisLine={{ stroke: '#1E3A5F' }}
                  tickFormatter={(v) => (v as string).slice(5, 10)}
                  interval={4}
                />
                <YAxis
                  dataKey="magnitude"
                  name="震级"
                  stroke="#64748B"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={{ stroke: '#1E3A5F' }}
                  label={{ value: 'M', position: 'insideTopLeft', offset: 0, fill: '#64748B', fontSize: 11 }}
                />
                <ZAxis dataKey="energy" range={[20, 400]} name="能量" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  contentStyle={{ backgroundColor: '#0F1F3A', border: '1px solid #1E3A5F', borderRadius: '6px', fontSize: '12px' }}
                  formatter={(value: number, name) => {
                    if (name === '时间') return [String(value).slice(0, 16), name];
                    if (name === '震级') return [`M${value.toFixed(1)}`, name];
                    return [value, name];
                  }}
                />
                <Scatter name="地震事件" data={energyTimeline} fill="#8B5CF6" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </DataCard>
      </div>

      <DataCard title="近期地震事件" subtitle={`${region}近30天地震记录`} icon={<MapPin className="w-5 h-5" />}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-seismic-border">
                <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">发震时间</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">位置</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">震级</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">深度</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">纬度</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">经度</th>
              </tr>
            </thead>
            <tbody>
              {earthquakes.map((eq) => (
                <tr key={eq.id} className="border-b border-seismic-border/30 hover:bg-seismic-bg-secondary/30 transition-colors">
                  <td className="py-3 px-4 text-sm font-mono text-seismic-text">{formatDateTime(eq.time)}</td>
                  <td className="py-3 px-4 text-sm text-seismic-text">{eq.location}</td>
                  <td className="py-3 px-4">
                    <span className={clsx(
                      'px-2 py-1 rounded font-bold text-sm font-mono',
                      eq.magnitude >= 5 ? 'bg-seismic-red/20 text-seismic-red' :
                      eq.magnitude >= 4 ? 'bg-seismic-orange/20 text-seismic-orange' :
                      eq.magnitude >= 3 ? 'bg-yellow-500/20 text-yellow-500' :
                      'bg-seismic-green/20 text-seismic-green'
                    )}>
                      {formatMagnitude(eq.magnitude)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-seismic-text font-mono">{eq.depth} km</td>
                  <td className="py-3 px-4 text-sm font-mono text-seismic-text-muted">{eq.latitude.toFixed(4)}°N</td>
                  <td className="py-3 px-4 text-sm font-mono text-seismic-text-muted">{eq.longitude.toFixed(4)}°E</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataCard>
    </div>
  );
}
