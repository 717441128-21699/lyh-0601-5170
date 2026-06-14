export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function formatNumber(num: number, decimals = 2): string {
  return num.toFixed(decimals);
}

export function formatMagnitude(mag: number): string {
  return `M${mag.toFixed(1)}`;
}

export function formatLatency(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function roleLabel(role: string): string {
  const map: Record<string, string> = {
    national: '国家级管理员',
    provincial: '省级管理员',
    municipal: '市级管理员',
    station: '台站值班员',
  };
  return map[role] || role;
}

export function warningStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending_station: '待台站确认',
    pending_provincial: '待省局复核',
    pending_national: '待中国地震局批准',
    approved: '审批通过',
    rejected: '已驳回',
    published: '已发布',
  };
  return map[status] || status;
}

export function warningTypeLabel(type: string): string {
  const map: Record<string, string> = {
    activity: '地震活动性异常',
    stress: '地应力突增异常',
  };
  return map[type] || type;
}

export function stationStatusLabel(status: string): string {
  const map: Record<string, string> = {
    online: '在线',
    offline: '离线',
    warning: '告警',
  };
  return map[status] || status;
}

export function relativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return `${seconds}秒前`;
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return formatDate(dateStr);
}
