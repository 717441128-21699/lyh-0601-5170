import { Bell, Search, RefreshCw, Radio } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useState, useEffect } from 'react';
import { relativeTime, roleLabel } from '../utils/format';
import { api } from '../utils/request';
import type { Warning } from '../../shared/types';
import { clsx } from 'clsx';

export function Header() {
  const { user } = useAuthStore();
  const [now, setNow] = useState(new Date());
  const [pendingCount, setPendingCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [notifications, setNotifications] = useState<Warning[]>([]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadWarnings = async () => {
      try {
        const warnings = await api.get<Warning[]>('/api/warnings');
        const pending = warnings.filter(
          (w) => w.status.startsWith('pending_')
        );
        setPendingCount(pending.length);
        setNotifications(pending.slice(0, 5));
      } catch {
        // ignore
      }
    };
    loadWarnings();
  }, []);

  const formatCurrentTime = () => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  };

  return (
    <header className="h-16 bg-seismic-bg-secondary/80 backdrop-blur border-b border-seismic-border flex items-center justify-between px-6 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-seismic-text-muted">
          <Radio className="w-4 h-4 text-seismic-green animate-pulse" />
          <span className="text-xs font-mono">系统运行正常</span>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-seismic-text-dim" />
          <input
            type="text"
            placeholder="搜索地震事件、台站、区域..."
            className="w-80 pl-10 pr-4 py-2 bg-seismic-bg-card border border-seismic-border rounded-lg text-sm text-seismic-text placeholder-seismic-text-dim focus:outline-none focus:border-seismic-blue transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-sm font-mono text-seismic-text">{formatCurrentTime()}</div>
          <div className="text-xs text-seismic-text-muted">北京时间 UTC+8</div>
        </div>

        <button className="p-2 rounded-lg text-seismic-text-muted hover:text-seismic-blue hover:bg-seismic-bg-card transition-colors">
          <RefreshCw className="w-5 h-5" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="relative p-2 rounded-lg text-seismic-text-muted hover:text-seismic-text hover:bg-seismic-bg-card transition-colors"
          >
            <Bell className="w-5 h-5" />
            {pendingCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-seismic-red text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {pendingCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-seismic-bg-card border border-seismic-border rounded-lg shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-seismic-border flex items-center justify-between">
                <span className="text-sm font-semibold text-seismic-text">待处理预警</span>
                <span className="text-xs text-seismic-red">{pendingCount} 条</span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-seismic-text-muted">
                    暂无待处理预警
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="px-4 py-3 border-b border-seismic-border/50 hover:bg-seismic-bg-secondary/50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={clsx(
                                'px-1.5 py-0.5 text-[10px] font-bold rounded',
                                n.level === 1 && 'bg-seismic-red/20 text-seismic-red',
                                n.level === 2 && 'bg-seismic-orange/20 text-seismic-orange',
                                n.level === 3 && 'bg-seismic-yellow/20 text-seismic-orange'
                              )}
                            >
                              {n.level}级
                            </span>
                            <span className="text-xs text-seismic-text-muted">
                              {n.region}
                            </span>
                          </div>
                          <p className="text-xs text-seismic-text-muted mt-1 line-clamp-2">
                            {n.description}
                          </p>
                          <div className="text-[10px] text-seismic-text-dim mt-1">
                            {relativeTime(n.createdAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {user && (
          <div className="flex items-center gap-3 pl-4 border-l border-seismic-border">
            <div className="text-right">
              <div className="text-sm font-medium text-seismic-text">{user.name}</div>
              <div className="text-xs text-seismic-text-muted">{roleLabel(user.role)} · {user.region}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-seismic-blue to-seismic-purple flex items-center justify-center text-white text-sm font-bold">
              {user.name.charAt(0)}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
