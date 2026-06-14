import { useEffect, useState } from 'react';
import { Users, Plus, Edit2, Trash2, Search, Shield, ChevronDown, Download, Filter } from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { StatusBadge } from '../components/StatusBadge';
import { api } from '../utils/request';
import { roleLabel } from '../utils/format';
import type { User, UserRole } from '../../shared/types';
import { clsx } from 'clsx';
import { REGION_DATA } from '../utils/constants';

const roleColors: Record<UserRole, string> = {
  national: 'bg-seismic-red/10 text-seismic-red border-seismic-red/30',
  provincial: 'bg-seismic-orange/10 text-seismic-orange border-seismic-orange/30',
  municipal: 'bg-seismic-blue/10 text-seismic-blue border-seismic-blue/30',
  station: 'bg-seismic-green/10 text-seismic-green border-seismic-green/30',
};

export function Admin() {
  const [users, setUsers] = useState<User[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    role: 'station' as UserRole,
    region: '',
    regionCode: '',
  });
  const [searchText, setSearchText] = useState('');
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showRegionDropdown, setShowRegionDropdown] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await api.get<User[]>('/api/users');
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchText.toLowerCase()) ||
      u.username.toLowerCase().includes(searchText.toLowerCase()) ||
      u.region.includes(searchText)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/api/users/${editingUser.id}`, formData);
      } else {
        await api.post('/api/users', formData);
      }
      setShowModal(false);
      setEditingUser(null);
      resetForm();
      loadUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除该用户吗？')) return;
    try {
      await api.delete(`/api/users/${id}`);
      loadUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      name: user.name,
      role: user.role,
      region: user.region,
      regionCode: user.regionCode,
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({ username: '', name: '', role: 'station', region: '', regionCode: '' });
  };

  const openCreateModal = () => {
    setEditingUser(null);
    resetForm();
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-seismic-text flex items-center gap-2">
            <Users className="w-6 h-6 text-seismic-blue" />
            权限与报表管理
          </h1>
          <p className="text-sm text-seismic-text-muted mt-1">用户权限管理、区域数据权限控制及统计报表导出</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-outline flex items-center gap-1.5">
            <Download className="w-4 h-4" />
            导出报表
          </button>
          <button onClick={openCreateModal} className="btn-primary flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            新增用户
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: '国家级管理员', value: users.filter((u) => u.role === 'national').length, color: 'seismic-red' },
          { label: '省级管理员', value: users.filter((u) => u.role === 'provincial').length, color: 'seismic-orange' },
          { label: '市级管理员', value: users.filter((u) => u.role === 'municipal').length, color: 'seismic-blue' },
          { label: '台站值班员', value: users.filter((u) => u.role === 'station').length, color: 'seismic-green' },
        ].map((item) => (
          <DataCard key={item.label}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-seismic-text-muted">{item.label}</div>
                <div className={`mt-2 text-3xl font-bold font-mono text-${item.color}`}>{item.value}</div>
              </div>
              <Shield className={`w-8 h-8 text-${item.color} opacity-50`} />
            </div>
          </DataCard>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <DataCard title="权限层级说明" icon={<Shield className="w-5 h-5" />}>
          <div className="space-y-3">
            {[
              { role: 'national' as UserRole, label: '国家级管理员', desc: '全国数据查看权限、预警最终审批、全部用户管理、系统策略配置', color: 'seismic-red' },
              { role: 'provincial' as UserRole, label: '省级管理员', desc: '所辖省数据查看权限、预警复核权限、省内用户管理', color: 'seismic-orange' },
              { role: 'municipal' as UserRole, label: '市级管理员', desc: '所辖市数据查看权限、台站数据监控、统计报表查看', color: 'seismic-blue' },
              { role: 'station' as UserRole, label: '台站值班员', desc: '台站数据监控、预警初审确认、数据上报', color: 'seismic-green' },
            ].map((r) => (
              <div key={r.role} className="flex items-start gap-3 p-3 rounded-lg bg-seismic-bg-secondary/30 border border-seismic-border/50">
                <span className={clsx(
                  'px-2 py-0.5 text-xs rounded font-medium border flex-shrink-0 mt-0.5',
                  roleColors[r.role]
                )}>
                  {roleLabel(r.role)}
                </span>
                <div>
                  <div className="text-sm font-medium text-seismic-text">{r.label}</div>
                  <p className="text-xs text-seismic-text-muted mt-0.5 leading-relaxed">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard
          title="用户管理"
          subtitle={`共 ${users.length} 个用户账户`}
          icon={<Users className="w-5 h-5" />}
          className="col-span-2"
          actions={
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-seismic-text-dim" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索用户名、姓名、区域..."
                  className="pl-8 pr-3 py-1.5 w-64 bg-seismic-bg-secondary border border-seismic-border rounded-lg text-xs text-seismic-text placeholder-seismic-text-dim focus:outline-none focus:border-seismic-blue"
                />
              </div>
              <button className="p-1.5 rounded-lg border border-seismic-border text-seismic-text-muted hover:text-seismic-blue hover:border-seismic-blue transition-colors">
                <Filter className="w-4 h-4" />
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto -mx-4">
            <table className="w-full">
              <thead>
                <tr className="border-b border-seismic-border">
                  <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">用户信息</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">角色</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">管辖区域</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-seismic-text-muted">状态</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-seismic-text-muted">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-seismic-border/30 hover:bg-seismic-bg-secondary/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-seismic-blue to-seismic-purple flex items-center justify-center text-white text-sm font-bold">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-seismic-text">{user.name}</div>
                          <div className="text-xs text-seismic-text-muted font-mono">{user.username}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={clsx(
                        'px-2 py-1 text-xs rounded border font-medium',
                        roleColors[user.role]
                      )}>
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-seismic-text">{user.region}</span>
                      <div className="text-xs text-seismic-text-dim font-mono">{user.regionCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status="success" size="sm" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 justify-end">
                        <button
                          onClick={() => handleEdit(user)}
                          className="p-1.5 rounded-lg text-seismic-text-muted hover:text-seismic-blue hover:bg-seismic-blue/10 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="p-1.5 rounded-lg text-seismic-text-muted hover:text-seismic-red hover:bg-seismic-red/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataCard>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-seismic-bg-card border border-seismic-border rounded-xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-seismic-text mb-6">
              {editingUser ? '编辑用户' : '新增用户'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-seismic-text-muted mb-1.5">用户名</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="input-field"
                  placeholder="请输入登录用户名"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-seismic-text-muted mb-1.5">姓名</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="请输入用户姓名"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-seismic-text-muted mb-1.5">角色权限</label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { setShowRoleDropdown(!showRoleDropdown); setShowRegionDropdown(false); }}
                    className="w-full input-field flex items-center justify-between text-left"
                  >
                    <span>{roleLabel(formData.role)}</span>
                    <ChevronDown className="w-4 h-4 text-seismic-text-dim" />
                  </button>
                  {showRoleDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-seismic-bg-secondary border border-seismic-border rounded-lg shadow-lg z-10 overflow-hidden">
                      {(['national', 'provincial', 'municipal', 'station'] as UserRole[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, role: r });
                            setShowRoleDropdown(false);
                          }}
                          className={clsx(
                            'w-full px-4 py-2.5 text-left text-sm hover:bg-seismic-bg-card transition-colors',
                            formData.role === r && 'bg-seismic-blue/10 text-seismic-blue'
                          )}
                        >
                          {roleLabel(r)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm text-seismic-text-muted mb-1.5">管辖区域</label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { setShowRegionDropdown(!showRegionDropdown); setShowRoleDropdown(false); }}
                    className="w-full input-field flex items-center justify-between text-left"
                  >
                    <span>{formData.region || '请选择管辖区域'}</span>
                    <ChevronDown className="w-4 h-4 text-seismic-text-dim" />
                  </button>
                  {showRegionDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-seismic-bg-secondary border border-seismic-border rounded-lg shadow-lg z-10 overflow-hidden max-h-60 overflow-y-auto">
                      {REGION_DATA.map((r) => (
                        <button
                          key={r.code}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, region: r.name, regionCode: r.code });
                            setShowRegionDropdown(false);
                          }}
                          className={clsx(
                            'w-full px-4 py-2.5 text-left text-sm hover:bg-seismic-bg-card transition-colors flex items-center justify-between',
                            formData.regionCode === r.code && 'bg-seismic-blue/10 text-seismic-blue'
                          )}
                        >
                          <span>{r.name}</span>
                          <span className="text-xs text-seismic-text-dim font-mono">{r.code}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="btn-outline"
                >
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  {editingUser ? '保存修改' : '创建用户'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
