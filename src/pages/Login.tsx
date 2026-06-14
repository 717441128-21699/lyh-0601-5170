import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radar, Lock, User, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { clsx } from 'clsx';

export function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const success = await login(username, password);
      if (success) {
        navigate('/dashboard');
      } else {
        setError('用户名或密码错误');
      }
    } catch {
      setError('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { username: 'admin', label: '国家级管理员', desc: '查看全国数据，最终审批' },
    { username: 'sichuan_admin', label: '省级管理员', desc: '查看四川省数据，省局复核' },
    { username: 'chengdu_admin', label: '市级管理员', desc: '查看成都市数据' },
    { username: 'station_wenchuan', label: '台站值班员', desc: '台站数据监控，预警确认' },
  ];

  return (
    <div className="min-h-screen bg-seismic-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-seismic-blue/50 to-transparent animate-pulse" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-seismic-purple/50 to-transparent animate-pulse" />
      </div>

      <div className="absolute top-20 left-20 w-64 h-64 bg-seismic-blue/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-20 w-80 h-80 bg-seismic-purple/10 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
        <div className="hidden md:block">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 rounded-xl bg-seismic-blue/20 border border-seismic-blue/30">
              <Radar className="w-10 h-10 text-seismic-blue" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-seismic-text tracking-tight">全国地震监测预警平台</h1>
              <p className="text-sm text-seismic-text-muted mt-1">National Seismic Monitoring & Early Warning System</p>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            {[
              '实时接入宽频带波形、GPS形变、地应力及深井水位多源数据流',
              '智能计算地震活动指数、断层锁定程度和短期概率预测',
              '三级审批流程保障预警发布科学严谨',
              'AI驱动的强余震预测与加密观测方案推荐',
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-seismic-blue mt-2 animate-pulse" />
                <p className="text-sm text-seismic-text-muted leading-relaxed">{item}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { value: '850+', label: '监测台站' },
              { value: '24/7', label: '实时监控' },
              { value: '4层', label: '防护体系' },
            ].map((stat) => (
              <div key={stat.label} className="data-card text-center py-4">
                <div className="text-2xl font-bold font-mono text-seismic-blue">{stat.value}</div>
                <div className="text-xs text-seismic-text-muted mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="data-card p-8">
          <div className="md:hidden flex items-center gap-3 mb-6 justify-center">
            <div className="p-2 rounded-lg bg-seismic-blue/20">
              <Radar className="w-8 h-8 text-seismic-blue" />
            </div>
            <h1 className="text-xl font-bold text-seismic-text">地震监测预警平台</h1>
          </div>

          <h2 className="text-xl font-bold text-seismic-text mb-1">账户登录</h2>
          <p className="text-sm text-seismic-text-muted mb-6">请使用授权账户登录系统</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-seismic-red/10 border border-seismic-red/30 text-seismic-red text-sm">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm text-seismic-text-muted mb-2">用户名</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-seismic-text-dim" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-field pl-10"
                  placeholder="请输入用户名"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-seismic-text-muted mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-seismic-text-dim" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10"
                  placeholder="请输入密码"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={clsx(
                'w-full py-3 rounded-lg font-medium text-white transition-all',
                loading
                  ? 'bg-seismic-blue/50 cursor-not-allowed'
                  : 'bg-seismic-blue hover:shadow-glow-blue hover:bg-blue-600 active:scale-[0.98]'
              )}
            >
              {loading ? '登录中...' : '登录系统'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-seismic-border">
            <p className="text-xs text-seismic-text-muted mb-3">演示账户 (密码均为 123456)</p>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.username}
                  onClick={() => {
                    setUsername(acc.username);
                    setPassword('123456');
                  }}
                  className={clsx(
                    'p-2 rounded-lg border text-left transition-all text-xs',
                    username === acc.username
                      ? 'border-seismic-blue bg-seismic-blue/10'
                      : 'border-seismic-border hover:border-seismic-blue/50 bg-seismic-bg-secondary/50'
                  )}
                >
                  <div className="font-medium text-seismic-text">{acc.label}</div>
                  <div className="text-seismic-text-dim mt-0.5">{acc.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
