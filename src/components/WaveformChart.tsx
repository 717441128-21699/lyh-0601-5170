import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { WaveformPoint } from '../../shared/types';
import { formatTime } from '../utils/format';

interface WaveformChartProps {
  data: WaveformPoint[];
  height?: number;
  color?: string;
  stationName?: string;
}

export function WaveformChart({
  data,
  height = 200,
  color = '#3B82F6',
  stationName,
}: WaveformChartProps) {
  const sampledData = data.length > 500
    ? data.filter((_, i) => i % Math.ceil(data.length / 500) === 0)
    : data;

  return (
    <div className="w-full">
      {stationName && (
        <div className="text-xs text-seismic-text-muted mb-2 font-mono">
          台站: {stationName}
        </div>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={sampledData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id={`waveformGradient-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" vertical={false} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(v) => formatTime(v)}
            stroke="#64748B"
            tick={{ fontSize: 10, fill: '#64748B' }}
            axisLine={{ stroke: '#1E3A5F' }}
          />
          <YAxis
            stroke="#64748B"
            tick={{ fontSize: 10, fill: '#64748B' }}
            axisLine={{ stroke: '#1E3A5F' }}
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0F1F3A',
              border: '1px solid #1E3A5F',
              borderRadius: '6px',
              fontSize: '12px',
            }}
            labelFormatter={(v) => formatTime(v as string)}
            formatter={(value: number) => [value.toFixed(2), '振幅']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            fill={`url(#waveformGradient-${color.replace('#', '')})`}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface MultiStationWaveformProps {
  stations: { id: string; name: string; data: WaveformPoint[]; color: string }[];
  height?: number;
}

export function MultiStationWaveform({ stations, height = 300 }: MultiStationWaveformProps) {
  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" vertical={false} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(v) => formatTime(v as string)}
            stroke="#64748B"
            tick={{ fontSize: 10, fill: '#64748B' }}
            axisLine={{ stroke: '#1E3A5F' }}
          />
          <YAxis
            stroke="#64748B"
            tick={{ fontSize: 10, fill: '#64748B' }}
            axisLine={{ stroke: '#1E3A5F' }}
            width={40}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0F1F3A',
              border: '1px solid #1E3A5F',
              borderRadius: '6px',
              fontSize: '12px',
            }}
            labelFormatter={(v) => formatTime(v as string)}
          />
          {stations.map((station) => (
            <Line
              key={station.id}
              data={station.data}
              type="monotone"
              dataKey="value"
              stroke={station.color}
              strokeWidth={1}
              dot={false}
              name={station.name}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-4 mt-3">
        {stations.map((s) => (
          <div key={s.id} className="flex items-center gap-2 text-xs text-seismic-text-muted">
            <span className="w-3 h-0.5 rounded" style={{ backgroundColor: s.color }} />
            {s.name}
          </div>
        ))}
      </div>
    </div>
  );
}
