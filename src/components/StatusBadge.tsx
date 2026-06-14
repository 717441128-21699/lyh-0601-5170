import { clsx } from 'clsx';

interface StatusBadgeProps {
  status: 'online' | 'offline' | 'warning' | 'success' | 'danger' | 'pending';
  size?: 'sm' | 'md';
  showDot?: boolean;
}

const statusConfig = {
  online: { label: '在线', color: 'text-seismic-green bg-seismic-green/10 border-seismic-green/30', dot: 'bg-seismic-green' },
  offline: { label: '离线', color: 'text-seismic-text-dim bg-seismic-text-dim/10 border-seismic-text-dim/30', dot: 'bg-seismic-text-dim' },
  warning: { label: '告警', color: 'text-seismic-orange bg-seismic-orange/10 border-seismic-orange/30', dot: 'bg-seismic-orange animate-pulse' },
  success: { label: '正常', color: 'text-seismic-green bg-seismic-green/10 border-seismic-green/30', dot: 'bg-seismic-green' },
  danger: { label: '危险', color: 'text-seismic-red bg-seismic-red/10 border-seismic-red/30', dot: 'bg-seismic-red animate-pulse' },
  pending: { label: '待处理', color: 'text-seismic-blue bg-seismic-blue/10 border-seismic-blue/30', dot: 'bg-seismic-blue animate-pulse' },
};

export function StatusBadge({ status, size = 'md', showDot = true }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.offline;
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';

  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded border font-medium', config.color, sizeClasses)}>
      {showDot && <span className={clsx('w-1.5 h-1.5 rounded-full', config.dot)} />}
      {config.label}
    </span>
  );
}
