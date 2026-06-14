import { useState } from 'react';
import { FileSpreadsheet, Upload, Activity, AlertTriangle, Gauge, MapPin, FileCheck, TrendingUp } from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { StatusBadge } from '../components/StatusBadge';
import { api } from '../utils/request';
import { clsx } from 'clsx';
import type { AftershockPoint, PredictionResult, ObservationPlan } from '../../shared/types';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

export function HistoryAnalysis() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<{
    uploadId: string;
    filename: string;
    totalRecords: number;
    mainShockMagnitude: number;
    aftershockCount: number;
  } | null>(null);
  const [aftershocks, setAftershocks] = useState<AftershockPoint[]>([]);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [observationPlan, setObservationPlan] = useState<ObservationPlan | null>(null);

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      alert('请上传Excel文件 (.xlsx / .xls)');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 90) {
          clearInterval(interval);
          return 90;
        }
        return p + Math.random() * 15;
      });
    }, 200);

    try {
      const result = await api.post<typeof uploadResult>('/api/history/upload', {
        filename: file.name,
      });

      clearInterval(interval);
      setUploadProgress(100);
      setUploadResult(result);

      const [aftershockData, predictionData, planData] = await Promise.all([
        api.get<AftershockPoint[]>(`/api/history/aftershock/${result.uploadId}`),
        api.get<PredictionResult[]>(`/api/history/prediction/${result.uploadId}`),
        api.get<ObservationPlan>(`/api/history/observation-plan/${result.uploadId}`),
      ]);

      setAftershocks(aftershockData);
      setPredictions(predictionData);
      setObservationPlan(planData);
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const scatterData = aftershocks.map((p) => ({
    hours: (new Date(p.time).getTime() - new Date(aftershocks.find((a) => a.type === 'main')?.time || p.time).getTime()) / 3600000,
    magnitude: p.magnitude,
    type: p.type,
    distance: p.distance,
    depth: p.depth,
  }));

  const magDistribution = [
    { range: 'M1-2', count: aftershocks.filter((a) => a.magnitude >= 1 && a.magnitude < 2).length, color: '#3B82F6' },
    { range: 'M2-3', count: aftershocks.filter((a) => a.magnitude >= 2 && a.magnitude < 3).length, color: '#06B6D4' },
    { range: 'M3-4', count: aftershocks.filter((a) => a.magnitude >= 3 && a.magnitude < 4).length, color: '#48BB78' },
    { range: 'M4-5', count: aftershocks.filter((a) => a.magnitude >= 4 && a.magnitude < 5).length, color: '#F6AD55' },
    { range: 'M5-6', count: aftershocks.filter((a) => a.magnitude >= 5 && a.magnitude < 6).length, color: '#E53E3E' },
    { range: 'M6+', count: aftershocks.filter((a) => a.magnitude >= 6).length, color: '#8B5CF6' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-seismic-text flex items-center gap-2">
          <FileSpreadsheet className="w-6 h-6 text-seismic-purple" />
          历史地震数据分析
        </h1>
        <p className="text-sm text-seismic-text-muted mt-1">上传历史地震目录Excel，系统自动分析余震序列并预测强余震概率</p>
      </div>

      <DataCard
        title="上传历史地震目录"
        subtitle="支持 .xlsx / .xls 格式，包含发震时间、震级、经纬度、深度等字段"
        icon={<Upload className="w-5 h-5" />}
      >
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          onClick={() => document.getElementById('fileInput')?.click()}
          className={clsx(
            'border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all',
            isDragging
              ? 'border-seismic-blue bg-seismic-blue/10'
              : 'border-seismic-border hover:border-seismic-blue/50 bg-seismic-bg-secondary/30'
          )}
        >
          <input
            id="fileInput"
            type="file"
            accept=".xlsx,.xls"
            onChange={onFileSelect}
            className="hidden"
          />
          <div className={clsx(
            'w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-all',
            isDragging ? 'bg-seismic-blue/20' : 'bg-seismic-bg-card'
          )}>
            <FileSpreadsheet className={clsx('w-8 h-8', isDragging ? 'text-seismic-blue' : 'text-seismic-text-muted')} />
          </div>
          <p className="text-sm text-seismic-text mb-2">
            {isDragging ? '松开鼠标上传文件' : '拖拽Excel文件到此处，或点击选择文件'}
          </p>
          <p className="text-xs text-seismic-text-muted">支持 .xlsx / .xls 格式，最大 50MB</p>

          {uploading && (
            <div className="mt-6 max-w-md mx-auto">
              <div className="h-2 bg-seismic-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-seismic-blue to-seismic-cyan transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-seismic-text-muted mt-2">{Math.floor(uploadProgress)}% - 正在解析数据...</p>
            </div>
          )}
        </div>

        {uploadResult && (
          <div className="mt-6 grid grid-cols-4 gap-4">
            {[
              { label: '文件名', value: uploadResult.filename, icon: FileSpreadsheet, color: 'seismic-blue' },
              { label: '记录总数', value: uploadResult.totalRecords.toLocaleString(), icon: Activity, color: 'seismic-cyan' },
              { label: '主震震级', value: `M${uploadResult.mainShockMagnitude}`, icon: Gauge, color: 'seismic-orange' },
              { label: '余震数量', value: uploadResult.aftershockCount, icon: TrendingUp, color: 'seismic-purple' },
            ].map((item) => (
              <div key={item.label} className="p-4 rounded-lg bg-seismic-bg-secondary/50 border border-seismic-border/50">
                <div className="flex items-center gap-2 mb-2">
                  <item.icon className={`w-4 h-4 text-${item.color}`} />
                  <span className="text-xs text-seismic-text-muted">{item.label}</span>
                </div>
                <div className={`text-xl font-bold font-mono text-${item.color}`}>{item.value}</div>
              </div>
            ))}
          </div>
        )}
      </DataCard>

      {uploadResult && (
        <>
          <div className="grid grid-cols-2 gap-6">
            <DataCard title="余震序列分布图" subtitle="主震后余震随时间衰减序列" icon={<Activity className="w-5 h-5 text-seismic-blue" />}>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                    <XAxis
                      dataKey="hours"
                      name="主震后时间"
                      unit="h"
                      stroke="#64748B"
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      axisLine={{ stroke: '#1E3A5F' }}
                    />
                    <YAxis
                      dataKey="magnitude"
                      name="震级"
                      stroke="#64748B"
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      axisLine={{ stroke: '#1E3A5F' }}
                      label={{ value: 'M', position: 'insideTopLeft', fill: '#64748B', fontSize: 11 }}
                    />
                    <ZAxis dataKey="distance" range={[30, 200]} name="距离" />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{ backgroundColor: '#0F1F3A', border: '1px solid #1E3A5F', borderRadius: '6px', fontSize: '12px' }}
                      formatter={(value: number, name) => {
                        if (name === '主震后时间') return [`${value.toFixed(1)}h`, name];
                        if (name === '震级') return [`M${value.toFixed(1)}`, name];
                        if (name === '距离') return [`${value.toFixed(1)}km`, name];
                        return [value, name];
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Scatter name="前震" data={scatterData.filter((d) => d.type === 'foreshock')} fill="#F6AD55" />
                    <Scatter name="主震" data={scatterData.filter((d) => d.type === 'main')} fill="#E53E3E" />
                    <Scatter name="余震" data={scatterData.filter((d) => d.type === 'aftershock')} fill="#3B82F6" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </DataCard>

            <DataCard title="余震震级分布" subtitle="各震级区间余震数量统计" icon={<BarChart className="w-5 h-5 text-seismic-cyan" />}>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={magDistribution} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" vertical={false} />
                    <XAxis dataKey="range" stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} />
                    <YAxis stroke="#64748B" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={{ stroke: '#1E3A5F' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F1F3A', border: '1px solid #1E3A5F', borderRadius: '6px', fontSize: '12px' }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {magDistribution.map((entry, index) => (
                        <rect key={index} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </DataCard>
          </div>

          <DataCard
            title="强余震概率预测"
            subtitle="基于 Omori 定律和统计模型的强余震发生概率"
            icon={<AlertTriangle className="w-5 h-5 text-seismic-orange" />}
          >
            <div className="grid grid-cols-3 gap-4">
              {predictions.map((p) => (
                <div
                  key={p.timeWindow}
                  className={clsx(
                    'p-5 rounded-xl border transition-all',
                    p.exceeded
                      ? 'bg-seismic-red/5 border-seismic-red/30 shadow-glow-red'
                      : 'bg-seismic-bg-secondary/50 border-seismic-border/50'
                  )}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-seismic-text">{p.timeWindow}</span>
                    {p.exceeded && <StatusBadge status="danger" />}
                  </div>
                  <div className="relative mb-4">
                    <div className="flex items-end justify-between h-20">
                      <div className="text-4xl font-bold font-mono text-seismic-blue">
                        {(p.probability * 100).toFixed(1)}
                        <span className="text-lg text-seismic-text-muted">%</span>
                      </div>
                      <div className="text-xs text-seismic-text-muted text-right">
                        <div>阈值: {(p.threshold * 100)}%</div>
                        <div className="mt-1">置信度: {(p.confidence * 100)}%</div>
                      </div>
                    </div>
                    <div className="h-2 bg-seismic-border rounded-full overflow-hidden mt-3">
                      <div
                        className={clsx(
                          'h-full rounded-full transition-all',
                          p.exceeded
                            ? 'bg-gradient-to-r from-seismic-orange to-seismic-red'
                            : 'bg-gradient-to-r from-seismic-blue to-seismic-cyan'
                        )}
                        style={{ width: `${Math.min(p.probability * 100, 100)}%` }}
                      />
                    </div>
                    <div
                      className="absolute top-0 h-full w-0.5 bg-seismic-red"
                      style={{ left: `${p.threshold * 100}%`, transform: 'translateX(-50%)', marginTop: '84px', height: '8px' }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-seismic-text-muted">预测震级范围</span>
                    <span className="font-mono text-seismic-orange font-medium">{p.magnitudeRange}</span>
                  </div>
                </div>
              ))}
            </div>

            {predictions.some((p) => p.exceeded) && (
              <div className="mt-6 p-4 rounded-lg bg-seismic-orange/10 border border-seismic-orange/30 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-seismic-orange flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-seismic-orange">异常提醒：强余震发生概率超过阈值</div>
                  <p className="text-xs text-seismic-text-muted mt-1">
                    建议立即启动加密观测方案，加强台站监测密度，关注应力场变化趋势。详见下方推荐方案。
                  </p>
                </div>
              </div>
            )}
          </DataCard>

          {observationPlan && (
            <DataCard
              title="推荐加密观测方案"
              subtitle={`${observationPlan.title} · 周期: ${observationPlan.duration} · 预估费用: ${observationPlan.estimatedCost}`}
              icon={<FileCheck className="w-5 h-5 text-seismic-green" />}
            >
              <div className="mb-4 p-4 rounded-lg bg-seismic-bg-secondary/50 border border-seismic-border/50">
                <div className="text-xs text-seismic-text-muted mb-2">方案依据</div>
                <p className="text-sm text-seismic-text leading-relaxed">{observationPlan.justification}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-seismic-border">
                      <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">台站/设备名称</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">观测类型</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">部署动作</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">优先级</th>
                    </tr>
                  </thead>
                  <tbody>
                    {observationPlan.stations.map((s, idx) => (
                      <tr key={idx} className="border-b border-seismic-border/30 hover:bg-seismic-bg-secondary/30">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-seismic-blue" />
                            <span className="text-sm text-seismic-text">{s.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-seismic-text-muted">{s.type}</td>
                        <td className="py-3 px-4">
                          <span className={clsx(
                            'px-2 py-1 text-xs rounded',
                            s.action === 'deploy' && 'bg-seismic-blue/10 text-seismic-blue',
                            s.action === 'enhance' && 'bg-seismic-purple/10 text-seismic-purple',
                            s.action === 'maintain' && 'bg-seismic-green/10 text-seismic-green'
                          )}>
                            {s.action === 'deploy' ? '新增布设' : s.action === 'enhance' ? '加密增强' : '维护保障'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={clsx(
                            'px-2 py-1 text-xs rounded font-medium',
                            s.priority === 'high' && 'bg-seismic-red/10 text-seismic-red',
                            s.priority === 'medium' && 'bg-seismic-orange/10 text-seismic-orange',
                            s.priority === 'low' && 'bg-seismic-green/10 text-seismic-green'
                          )}>
                            {s.priority === 'high' ? '高' : s.priority === 'medium' ? '中' : '低'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DataCard>
          )}
        </>
      )}
    </div>
  );
}
