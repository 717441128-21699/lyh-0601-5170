import { useEffect, useState } from 'react';
import { FileText, TrendingUp, TrendingDown, AlertTriangle, Lightbulb, Calendar, ChevronRight, Activity, MapPin, BarChart3 } from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { api } from '../utils/request';
import { clsx } from 'clsx';
import type { WeeklyReport } from '../../shared/types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';

const ANOMALY_LEVEL_COLORS = {
  high: 'bg-seismic-red/10 text-seismic-red border-seismic-red/30',
  medium: 'bg-seismic-orange/10 text-seismic-orange border-seismic-orange/30',
  low: 'bg-seismic-blue/10 text-seismic-blue border-seismic-blue/30',
};

const ANOMALY_LABELS = { high: '高', medium: '中', low: '低' };

const ENERGY_COLORS = ['#3B82F6', '#06B6D4', '#8B5CF6', '#48BB78', '#F6AD55', '#E53E3E', '#EC4899', '#14B8A6'];

export function Reports() {
  const [reports, setReports] = useState<Array<{ id: string; title: string; startDate: string; endDate: string }>>([]);
  const [selectedReport, setSelectedReport] = useState<WeeklyReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const list = await api.get<typeof reports>('/api/reports');
        setReports(list);
        if (list.length > 0) {
          const detail = await api.get<WeeklyReport>(`/api/reports/${list[0].id}`);
          setSelectedReport(detail);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const loadReport = async (id: string) => {
    try {
      const detail = await api.get<WeeklyReport>(`/api/reports/${id}`);
      setSelectedReport(detail);
    } catch (err) {
      console.error(err);
    }
  };

  const trendData = selectedReport ? [
    { name: '上周', activity: selectedReport.activityIndex.lastWeek },
    { name: '本周', activity: selectedReport.activityIndex.current },
    { name: '去年同期', activity: selectedReport.activityIndex.lastYear },
  ] : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-pulse text-seismic-text-muted">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-seismic-text flex items-center gap-2">
            <FileText className="w-6 h-6 text-seismic-cyan" />
            地震趋势诊断周报
          </h1>
          <p className="text-sm text-seismic-text-muted mt-1">每周自动生成的地震活动性分析与趋势预测报告</p>
        </div>
        <button className="btn-outline flex items-center gap-1.5">
          <Calendar className="w-4 h-4" />
          选择日期范围
        </button>
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="col-span-1">
          <DataCard title="历史报告归档" icon={<FileText className="w-5 h-5" />}>
            <div className="space-y-1">
              {reports.map((r) => (
                <button
                  key={r.id}
                  onClick={() => loadReport(r.id)}
                  className={clsx(
                    'w-full text-left p-3 rounded-lg transition-all flex items-center justify-between',
                    selectedReport?.id === r.id
                      ? 'bg-seismic-blue/10 border border-seismic-blue/30'
                      : 'hover:bg-seismic-bg-secondary/50 border border-transparent'
                  )}
                >
                  <div>
                    <div className="text-sm font-medium text-seismic-text">{r.title}</div>
                    <div className="text-xs text-seismic-text-muted mt-0.5">{r.startDate} ~ {r.endDate}</div>
                  </div>
                  <ChevronRight className={clsx(
                    'w-4 h-4 transition-colors',
                    selectedReport?.id === r.id ? 'text-seismic-blue' : 'text-seismic-text-dim'
                  )} />
                </button>
              ))}
            </div>
          </DataCard>
        </div>

        {selectedReport && (
          <div className="col-span-3 space-y-6">
            <DataCard>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-seismic-text">{selectedReport.year}年第{selectedReport.weekNumber}周地震趋势诊断报告</h2>
                  <p className="text-sm text-seismic-text-muted mt-1">报告周期: {selectedReport.startDate} ~ {selectedReport.endDate}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-outline">导出 PDF</button>
                  <button className="btn-primary">推送至相关部门</button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-seismic-bg-secondary/50 border border-seismic-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-seismic-blue" />
                    <span className="text-xs text-seismic-text-muted">活动指数</span>
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-2xl font-bold font-mono text-seismic-blue">{selectedReport.activityIndex.current}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className={clsx(
                      'flex items-center gap-0.5',
                      selectedReport.activityIndex.momChange >= 0 ? 'text-seismic-red' : 'text-seismic-green'
                    )}>
                      {selectedReport.activityIndex.momChange >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      环比 {Math.abs(selectedReport.activityIndex.momChange)}%
                    </span>
                    <span className={clsx(
                      'flex items-center gap-0.5',
                      selectedReport.activityIndex.yoyChange >= 0 ? 'text-seismic-red' : 'text-seismic-green'
                    )}>
                      {selectedReport.activityIndex.yoyChange >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      同比 {Math.abs(selectedReport.activityIndex.yoyChange)}%
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-seismic-bg-secondary/50 border border-seismic-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="w-4 h-4 text-seismic-cyan" />
                    <span className="text-xs text-seismic-text-muted">地震次数</span>
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-2xl font-bold font-mono text-seismic-cyan">{selectedReport.earthquakeCount.current}</span>
                    <span className="text-xs text-seismic-text-muted">次</span>
                  </div>
                  <div className="text-xs text-seismic-text-muted">
                    上周: {selectedReport.earthquakeCount.lastWeek}次 · 
                    <span className={selectedReport.earthquakeCount.change >= 0 ? ' text-seismic-red' : ' text-seismic-green'}>
                      {' '}{selectedReport.earthquakeCount.change >= 0 ? '+' : ''}{selectedReport.earthquakeCount.change}%
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-seismic-bg-secondary/50 border border-seismic-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-seismic-orange" />
                    <span className="text-xs text-seismic-text-muted">最大震级</span>
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-2xl font-bold font-mono text-seismic-orange">M{selectedReport.maxMagnitude.value}</span>
                  </div>
                  <div className="text-xs text-seismic-text-muted truncate">
                    {selectedReport.maxMagnitude.region}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-seismic-bg-secondary/50 border border-seismic-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-seismic-red" />
                    <span className="text-xs text-seismic-text-muted">前兆异常</span>
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="text-2xl font-bold font-mono text-seismic-red">{selectedReport.anomalies.length}</span>
                    <span className="text-xs text-seismic-text-muted">项</span>
                  </div>
                  <div className="flex gap-1 text-xs">
                    {['high', 'medium', 'low'].map((level) => {
                      const count = selectedReport.anomalies.filter((a) => a.level === level).length;
                      return count > 0 ? (
                        <span key={level} className={clsx('px-1.5 py-0.5 rounded border text-[10px]', ANOMALY_LEVEL_COLORS[level as keyof typeof ANOMALY_LEVEL_COLORS])}>
                          {ANOMALY_LABELS[level as keyof typeof ANOMALY_LABELS]} {count}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <DataCard title="活动指数对比" subtitle="本周 vs 上周 vs 去年同期" className="!p-0 !border-0">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748B" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} />
                        <YAxis stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} />
                        <Tooltip contentStyle={{ backgroundColor: '#0F1F3A', border: '1px solid #1E3A5F', borderRadius: '6px', fontSize: '12px' }} />
                        <Bar dataKey="activity" name="活动指数" radius={[6, 6, 0, 0]}>
                          {trendData.map((_, index) => (
                            <rect key={index} fill={index === 1 ? '#3B82F6' : index === 0 ? '#06B6D4' : '#8B5CF6'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </DataCard>

                <DataCard title="能量释放区域分布" subtitle="各区域能量释放占比" className="!p-0 !border-0">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={selectedReport.energyDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={85}
                          paddingAngle={2}
                          dataKey="percentage"
                          nameKey="region"
                        >
                          {selectedReport.energyDistribution.map((_, index) => (
                            <Cell key={index} fill={ENERGY_COLORS[index % ENERGY_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0F1F3A', border: '1px solid #1E3A5F', borderRadius: '6px', fontSize: '12px' }}
                          formatter={(value: number) => [`${value}%`, '占比']}
                        />
                        <Legend wrapperStyle={{ fontSize: '10px' }} iconType="circle" />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </DataCard>
              </div>

              <DataCard title="前兆异常统计" subtitle={`本周共发现 ${selectedReport.anomalies.length} 项前兆异常`} icon={<AlertTriangle className="w-5 h-5" />}>
                <div className="space-y-2">
                  {selectedReport.anomalies.map((a) => (
                    <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-seismic-bg-secondary/30 border border-seismic-border/50">
                      <div className="flex items-center gap-3">
                        <span className={clsx(
                          'px-2 py-0.5 text-xs rounded border font-medium',
                          ANOMALY_LEVEL_COLORS[a.level as keyof typeof ANOMALY_LEVEL_COLORS]
                        )}>
                          {ANOMALY_LABELS[a.level as keyof typeof ANOMALY_LABELS]}
                        </span>
                        <span className="text-sm font-medium text-seismic-text">{a.type}</span>
                        <span className="text-xs text-seismic-text-muted">{a.description}</span>
                      </div>
                      <span className="text-xs text-seismic-text-muted">{a.region}</span>
                    </div>
                  ))}
                </div>
              </DataCard>

              <div className="mt-6">
                <DataCard
                  title="监测策略优化与应急部署建议"
                  subtitle="基于本周数据分析的专业建议"
                  icon={<Lightbulb className="w-5 h-5 text-yellow-500" />}
                >
                  <div className="space-y-3">
                    {selectedReport.recommendations.map((rec, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
                        <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-bold text-yellow-500">{idx + 1}</span>
                        </div>
                        <p className="text-sm text-seismic-text leading-relaxed">{rec}</p>
                      </div>
                    ))}
                  </div>
                </DataCard>
              </div>

              <div className="mt-6 p-4 rounded-lg bg-seismic-blue/5 border border-seismic-blue/20">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-seismic-text-muted">报告生成时间: {new Date().toLocaleString('zh-CN')}</span>
                  <span className="text-seismic-text-muted">签发人: 系统自动生成 · 中国地震台网中心</span>
                </div>
              </div>
            </DataCard>
          </div>
        )}
      </div>
    </div>
  );
}
