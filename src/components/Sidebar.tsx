import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  MapPin,
  AlertTriangle,
  FileBarChart,
  Users,
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Radar,
} from 'lucide-react';
import { useState } from 'react';
import { clsx } from 'clsx';
import { useAuthStore } from '../store/useAuthStore';
import { roleLabel } from '../utils/format';

const navItems = [
  { to: '/dashboard', icon: Activity, label: '实时监测' },
  { to: '/earthquake/national', icon: MapPin, label: '震区详情' },
  { to: '/warnings', icon: AlertTriangle, label: '预警审批' },
  { to: '/history', icon: FileBarChart, label: '历史分析' },
  { to: '/reports', icon: FileText, label: '趋势周报' },
  { to: '/admin', icon: Users, label: '权限管理', roles: ['national', 'provincial'] },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={clsx(
        'flex flex-col h-screen bg-seismic-bg-secondary border-r border-seismic-border transition-all duration-300 sticky top-0',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-seismic-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-seismic-blue/20">
              <Radar className="w-5 h-5 text-seismic-blue" />
            </div>
            <div>
              <div className="text-sm font-bold text-seismic-text">地震监测预警</div>
              <div className="text-[10px] text-seismic-text-muted">SEISMIC MONITOR</div>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-seismic-text-muted hover:text-seismic-text hover:bg-seismic-bg-card transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 py-4 px-2 overflow-y-auto">
        <div className="space-y-1">
          {navItems
            .filter((item) => !item.roles || (user && item.roles.includes(user.role)))
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                    isActive
                      ? 'bg-seismic-blue/15 text-seismic-blue border border-seismic-blue/30 shadow-glow-blue'
                      : 'text-seismic-text-muted hover:text-seismic-text hover:bg-seismic-bg-card'
                  )
                }
              >
                <item.icon className={clsx('w-5 h-5 flex-shrink-0')} />
                {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
              </NavLink>
            ))}
        </div>
      </nav>

      <div className="border-t border-seismic-border p-3">
        {!collapsed && user ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 px-2">
              <div className="w-9 h-9 rounded-full bg-seismic-blue/20 flex items-center justify-center text-seismic-blue text-sm font-semibold">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-seismic-text truncate">{user.name}</div>
                <div className="text-xs text-seismic-text-muted truncate">{roleLabel(user.role)}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-seismic-text-muted hover:text-seismic-red hover:bg-seismic-red/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">退出登录</span>
            </button>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-seismic-text-muted hover:text-seismic-red hover:bg-seismic-red/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
