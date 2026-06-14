import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Radio,
  TrendingUp,
  TrendingDown,
  Minus,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { HeatMap } from '../components/HeatMap';
import { StatusBadge } from '../components/StatusBadge';
import { WaveformChart } from '../components/WaveformChart';
import { api } from '../utils/request';
import {
  formatNumber,
  formatMagnitude,
  formatLatency,
  relativeTime,
  warningTypeLabel,
} from '../utils/format';
import type {
  HeatmapPoint,
  Earthquake,
  FaultRanking,
  Warning,
  DataflowStatus,
  WaveformPoint,
  EnergyTimelinePoint,
} from '../../shared/types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';

export function Dashboard() {
  const navigate = useNavigate();
  const [heatmapData, setHeatmapData] = useState<HeatmapPoint[]>([]);
  const [recentQuakes, setRecentQuakes] = useState<Earthquake[]>([]);
  const [faultRanking, setFaultRanking] = useState<FaultRanking[]>([]);
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [dataflowStatus, setDataflowStatus] = useState<DataflowStatus[]>([]);
  const [waveformData, setWaveformData] = useState<WaveformPoint[]>([]);
  const [energyTimeline, setEnergyTimeline] = useState<EnergyTimelinePoint[]>([]);
  const [stats, setStats] = useState({
    todayCount: 0,
    weekCount: 0,
    maxMagnitude: 0,
    activeWarnings: 0,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [heatmap, quakes, faults, warns, dataflow, energy] = await Promise.all([
          api.get<HeatmapPoint[]>('/api/earthquakes/heatmap'),
          api.get<Earthquake[]>('/api/earthquakes/recent?limit=50'),
          api.get<FaultRanking[]>('/api/faults/ranking'),
          api.get<Warning[]>('/api/warnings'),
          api.get<DataflowStatus[]>('/api/warnings/dataflow/status'),
          api.get<EnergyTimelinePoint[]>('/api/earthquakes/energy/timeline?days=14'),
        ]);

        setHeatmapData(heatmap);
        setRecentQuakes(quakes);
        setFaultRanking(faults);
        setWarnings(warns);
        setDataflowStatus(dataflow);
        setEnergyTimeline(energy);

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);

        const todayCount = quakes.filter((q) => new Date(q.time) >= today).length;
        const weekCount = quakes.filter((q) => new Date(q.time) >= weekAgo).length;
        const maxMag = Math.max(...quakes.map((q) => q.magnitude));
        const activeWarns = warns.filter((w) => w.status.startsWith('pending_')).length;

        setStats({
          todayCount,
          weekCount,
          maxMagnitude: maxMag,
          activeWarnings: activeWarns,
        });

        if (quakes.length > 0) {
          const wf = await api.get<WaveformPoint[]>(`/api/earthquakes/waveform/station_001?days=1`);
          setWaveformData(wf);
        }
      } catch (err) {
        console.error('加载数据失败', err);
      }
    };

    loadData();
  }, []);

  const energyChartData = energyTimeline.slice(-20).map((e) => ({
    time: e.timestamp.slice(5, 16),
    magnitude: e.magnitude,
    energy: Math.log10(e.energy),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-seismic-text">实时监测看板</h1>
          <p className="text-sm text-seismic-text-muted mt-1">全国地震活动实时监控与分析</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status="success" />
          <span className="text-xs text-seismic-text-muted font-mono">系统运行正常</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '今日地震', value: stats.todayCount, icon: Activity, color: 'seismic-blue', suffix: '次' },
          { label: '近7天地震', value: stats.weekCount, icon: BarChart3, color: 'seismic-cyan', suffix: '次' },
          { label: '最大震级', value: formatNumber(stats.maxMagnitude, 1), icon: AlertTriangle, color: 'seismic-orange', suffix: 'M' },
          { label: '待处理预警', value: stats.activeWarnings, icon: Radio, color: 'seismic-red', suffix: '条' },
        ].map((item) => (
          <DataCard key={item.label} className="hover:scale-[1.02] transition-transform">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-seismic-text-muted">{item.label}</div>
                <div className={`mt-2 flex items-baseline gap-1`}>
                  <span className={`text-3xl font-bold font-mono text-${item.color}`}>{item.value}</span>
                  <span className="text-sm text-seismic-text-muted">{item.suffix}</span>
                </div>
              </div>
              <div className={`p-3 rounded-xl bg-${item.color}/10`}>
                <item.icon className={`w-6 h-6 text-${item.color}`} />
              </div>
            </div>
          </DataCard>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <DataCard
            title="全国地震分布热力图"
            subtitle="实时展示全国地震活动分布情况"
            icon={<MapPin className="w-5 h-5" />}
          >
            <HeatMap
              data={heatmapData}
              earthquakes={recentQuakes.slice(0, 5)}
              height={380}
              onPointClick={(p) => navigate(`/earthquake/${encodeURIComponent(p.region)}`)}
            />
          </DataCard>

          <div className="grid grid-cols-2 gap-6">
            <DataCard title="能量释放趋势" subtitle="近14天地震能量释放" icon={<BarChart3 className="w-5 h-5" />}>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={energyChartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748B" tick={{ fontSize: 9, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} interval={4} />
                    <YAxis stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} width={35} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0F1F3A', border: '1px solid #1E3A5F', borderRadius: '6px', fontSize: '12px' }}
                      formatter={(value: number) => [value.toFixed(1), '能量指数']}
                    />
                    <Bar dataKey="energy" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </DataCard>

            <DataCard title="实时波形监测" subtitle="汶川台站 CN510001 实时波形" icon={<Activity className="w-5 h-5" />}>
              <WaveformChart data={waveformData} height={180} color="#06B6D4" />
            </DataCard>
          </div>
        </div>

        <div className="space-y-6">
          <DataCard title="待处理预警" subtitle={`${stats.activeWarnings} 条待审批`} icon={<AlertTriangle className="w-5 h-5 text-seismic-orange" />}>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {warnings.filter((w) => w.status.startsWith('pending_')).slice(0, 5).map((w) => (
                <div
                  key={w.id}
                  onClick={() => navigate('/warnings')}
                  className="p-3 rounded-lg bg-seismic-bg-secondary/50 border border-seismic-border/50 hover:border-seismic-orange/50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className={clsx(
                        'px-1.5 py-0.5 text-[10px] font-bold rounded',
                        w.level === 1 && 'bg-seismic-red/20 text-seismic-red',
                        w.level === 2 && 'bg-seismic-orange/20 text-seismic-orange',
                        w.level === 3 && 'bg-yellow-500/20 text-yellow-500'
                      )}>
                        {w.level}级
                      </span>
                      <span className="text-xs text-seismic-text">{w.region}</span>
                    </div>
                    <span className="text-[10px] text-seismic-text-muted">{relativeTime(w.createdAt)}</span>
                  </div>
                  <p className="text-xs text-seismic-text-muted line-clamp-2">{warningTypeLabel(w.type)}</p>
                </div>
              ))}
              {warnings.filter((w) => w.status.startsWith('pending_')).length === 0 && (
                <div className="text-center py-8 text-sm text-seismic-text-muted">暂无待处理预警</div>
              )}
            </div>
            <button
              onClick={() => navigate('/warnings')}
              className="mt-4 w-full text-center text-xs text-seismic-blue hover:text-blue-400 flex items-center justify-center gap-1"
            >
              查看全部 <ChevronRight className="w-3 h-3" />
            </button>
          </DataCard>

          <DataCard title="近期地震" subtitle="最近地震事件" icon={<MapPin className="w-5 h-5" />}>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {recentQuakes.slice(0, 8).map((eq) => (
                <div
                  key={eq.id}
                  onClick={() => navigate(`/earthquake/${encodeURIComponent(eq.region)}`)}
                  className="flex items-center justify-between p-2.5 rounded-lg hover:bg-seismic-bg-secondary/50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={clsx(
                      'w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm',
                      eq.magnitude >= 5 ? 'bg-seismic-red/20 text-seismic-red' :
                      eq.magnitude >= 4 ? 'bg-seismic-orange/20 text-seismic-orange' :
                      eq.magnitude >= 3 ? 'bg-yellow-500/20 text-yellow-500' :
                      'bg-seismic-green/20 text-seismic-green'
                    )}>
                      {formatMagnitude(eq.magnitude)}
                    </div>
                    <div>
                      <div className="text-xs text-seismic-text">{eq.location}</div>
                      <div className="text-[10px] text-seismic-text-muted mt-0.5">深度 {eq.depth}km</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-seismic-text-muted">{relativeTime(eq.time)}</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      </div>

      <DataCard title="断层活动性排名 TOP 10" subtitle="按活动指数排序" icon={<TrendingUp className="w-5 h-5" />}>
        <div className="grid grid-cols-5 gap-4">
          {faultRanking.slice(0, 10).map((fault, idx) => (
            <div key={fault.id} className="p-3 rounded-lg bg-seismic-bg-secondary/50 border border-seismic-border/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-seismic-blue">#{idx + 1}</span>
                {fault.trend === 'up' && <TrendingUp className="w-3.5 h-3.5 text-seismic-red" />}
                {fault.trend === 'down' && <TrendingDown className="w-3.5 h-3.5 text-seismic-green" />}
                {fault.trend === 'stable' && <Minus className="w-3.5 h-3.5 text-seismic-text-muted" />}
              </div>
              <div className="text-sm font-medium text-seismic-text truncate mb-1">{fault.name}</div>
              <div className="text-[10px] text-seismic-text-muted mb-2">{fault.region}</div>
              <div className="flex items-center gap-2 mb-1">
                <div className="flex-1 h-1.5 rounded-full bg-seismic-border overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-seismic-blue to-seismic-cyan"
                    style={{ width: `${fault.activityIndex}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-seismic-text">{fault.activityIndex}</span>
              </div>
              <div className="flex justify-between text-[10px] text-seismic-text-muted">
                <span>锁定: {fault.lockLevel}%</span>
                <span>概率: {(fault.shortTermProbability * 100).toFixed(1)}%</span>
              </div>
            </div>
          ))}
        </div>
      </DataCard>

      <DataCard title="数据流接入状态" subtitle="各数据源实时监控" icon={<Radio className="w-5 h-5" />}>
        <div className="grid grid-cols-4 gap-4">
          {dataflowStatus.map((ds) => (
            <div key={ds.id} className="p-4 rounded-lg bg-seismic-bg-secondary/50 border border-seismic-border/50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-seismic-text">{ds.name}</span>
                <StatusBadge status={ds.connected ? 'online' : 'offline'} size="sm" />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-seismic-text-muted">延迟</span>
                  <span className="font-mono text-seismic-text">{formatLatency(ds.latency)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-seismic-text-muted">数据速率</span>
                  <span className="font-mono text-seismic-text">{ds.recordsPerMinute.toLocaleString()}/min</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-seismic-text-muted">数据质量</span>
                  <span className={clsx(
                    'font-mono',
                    ds.quality >= 98 ? 'text-seismic-green' : ds.quality >= 95 ? 'text-seismic-orange' : 'text-seismic-red'
                  )}>
                    {ds.quality}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}
