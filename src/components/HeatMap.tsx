import { useMemo } from 'react';
import type { HeatmapPoint, Earthquake } from '../../shared/types';
import { clsx } from 'clsx';

interface HeatMapProps {
  data: HeatmapPoint[];
  earthquakes?: Earthquake[];
  height?: number;
  onPointClick?: (point: HeatmapPoint) => void;
}

export function HeatMap({ data, earthquakes = [], height = 500, onPointClick }: HeatMapProps) {
  const width = 1000;

  const projectLng = (lng: number) => {
    const min = 73;
    const max = 136;
    return ((lng - min) / (max - min)) * (width - 100) + 50;
  };

  const projectLat = (lat: number) => {
    const min = 18;
    const max = 54;
    return height - (((lat - min) / (max - min)) * (height - 100) + 50);
  };

  const intensityColor = (intensity: number, magnitude: number) => {
    if (magnitude >= 6) return { color: '#E53E3E', size: 18 };
    if (magnitude >= 5) return { color: '#F6AD55', size: 14 };
    if (magnitude >= 4) return { color: '#FCD34D', size: 11 };
    if (magnitude >= 3) return { color: '#48BB78', size: 8 };
    return { color: '#3B82F6', size: 5 + intensity * 5 };
  };

  const points = useMemo(() => data, [data]);

  return (
    <div className="relative w-full bg-seismic-bg-secondary rounded-lg overflow-hidden border border-seismic-border grid-bg" style={{ height }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        {Array.from({ length: 10 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1={50}
            y1={50 + ((height - 100) / 9) * i}
            x2={width - 50}
            y2={50 + ((height - 100) / 9) * i}
            stroke="#1E3A5F"
            strokeWidth={0.5}
            strokeDasharray="2,4"
          />
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={`v-${i}`}
            x1={50 + ((width - 100) / 11) * i}
            y1={50}
            x2={50 + ((width - 100) / 11) * i}
            y2={height - 50}
            stroke="#1E3A5F"
            strokeWidth={0.5}
            strokeDasharray="2,4"
          />
        ))}

        {[50, 35, 20].map((lat, i) => (
          <text
            key={`lat-label-${i}`}
            x={40}
            y={projectLat(lat) + 4}
            fill="#64748B"
            fontSize={10}
            textAnchor="end"
          >
            {lat}°N
          </text>
        ))}
        {[80, 100, 120].map((lng, i) => (
          <text
            key={`lng-label-${i}`}
            x={projectLng(lng)}
            y={height - 35}
            fill="#64748B"
            fontSize={10}
            textAnchor="middle"
          >
            {lng}°E
          </text>
        ))}

        <defs>
          <radialGradient id="quakeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E53E3E" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#E53E3E" stopOpacity={0} />
          </radialGradient>
        </defs>

        {points.map((point, idx) => {
          const { color, size } = intensityColor(point.intensity, point.magnitude);
          const cx = projectLng(point.longitude);
          const cy = projectLat(point.latitude);
          return (
            <g
              key={idx}
              className="cursor-pointer transition-all hover:opacity-80"
              onClick={() => onPointClick?.(point)}
            >
              <circle cx={cx} cy={cy} r={size * 2} fill="url(#quakeGlow)" opacity={0.5} />
              <circle cx={cx} cy={cy} r={size} fill={color} opacity={0.85}>
                <animate attributeName="r" values={`${size};${size * 1.3};${size}`} dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.85;0.4;0.85" dur="2s" repeatCount="indefinite" />
              </circle>
            </g>
          );
        })}

        {earthquakes.slice(0, 10).map((eq) => {
          const cx = projectLng(eq.longitude);
          const cy = projectLat(eq.latitude);
          return (
            <g key={eq.id}>
              <circle cx={cx} cy={cy} r={8 + eq.magnitude} fill="none" stroke="#E53E3E" strokeWidth={1}>
                <animate attributeName="r" values={`${8 + eq.magnitude};${20 + eq.magnitude};${8 + eq.magnitude}`} dur="3s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0;1" dur="3s" repeatCount="indefinite" />
              </circle>
              <text x={cx + 10} y={cy - 8} fill="#E53E3E" fontSize={11} fontWeight="bold">
                M{eq.magnitude.toFixed(1)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="absolute bottom-3 right-3 bg-seismic-bg-card/90 backdrop-blur rounded p-3 border border-seismic-border">
        <div className="text-xs text-seismic-text-muted mb-2 font-medium">图例</div>
        <div className="space-y-1.5">
          {[
            { label: 'M ≥ 6.0', color: '#E53E3E', size: 14 },
            { label: 'M 5.0 - 5.9', color: '#F6AD55', size: 11 },
            { label: 'M 4.0 - 4.9', color: '#FCD34D', size: 9 },
            { label: 'M 3.0 - 3.9', color: '#48BB78', size: 7 },
            { label: 'M < 3.0', color: '#3B82F6', size: 5 },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span
                className={clsx('rounded-full')}
                style={{ width: item.size, height: item.size, backgroundColor: item.color }}
              />
              <span className="text-xs text-seismic-text-muted">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute top-3 left-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-seismic-red animate-pulse" />
        <span className="text-xs text-seismic-text-muted font-mono">实时监控中</span>
      </div>
    </div>
  );
}
