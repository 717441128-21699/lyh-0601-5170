import { useEffect, useState } from 'react';
import { AlertTriangle, Check, X, Clock, Filter, Eye } from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { ApprovalSteps } from '../components/ApprovalSteps';
import { api } from '../utils/request';
import { formatDateTime, roleLabel, warningStatusLabel, warningTypeLabel } from '../utils/format';
import type { Warning, WarningStatus } from '../../shared/types';
import { clsx } from 'clsx';
import { useAuthStore } from '../store/useAuthStore';

const filterTabs: Array<{ key: WarningStatus | 'all'; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'pending_station', label: '待台站确认' },
  { key: 'pending_provincial', label: '待省局复核' },
  { key: 'pending_national', label: '待国家局批准' },
  { key: 'approved', label: '审批通过' },
  { key: 'published', label: '已发布' },
  { key: 'rejected', label: '已驳回' },
];

export function Warnings() {
  const { user } = useAuthStore();
  const [warnings, setWarnings] = useState<Warning[]>([]);
  const [filter, setFilter] = useState<WarningStatus | 'all'>('all');
  const [selectedWarning, setSelectedWarning] = useState<Warning | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState<'approve' | 'reject' | 'publish'>('approve');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadWarnings();
  }, [filter]);

  const loadWarnings = async () => {
    try {
      const url = filter === 'all' ? '/api/warnings' : `/api/warnings?status=${filter}`;
      const data = await api.get<Warning[]>(url);
      setWarnings(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredWarnings = warnings;

  const canApprove = (w: Warning) => {
    if (!user) return false;
    if (w.status === 'pending_station' && user.role === 'station') return true;
    if (w.status === 'pending_provincial' && user.role === 'provincial') return true;
    if (w.status === 'pending_national' && user.role === 'national') return true;
    return false;
  };

  const canReject = (w: Warning) => {
    if (!user) return false;
    return ['pending_station', 'pending_provincial', 'pending_national'].includes(w.status);
  };

  const canPublish = (w: Warning) => {
    return w.status === 'approved' && user?.role === 'national';
  };

  const handleAction = async () => {
    if (!selectedWarning) return;
    setLoading(true);
    try {
      let url = '';
      if (modalAction === 'approve') url = `/api/warnings/${selectedWarning.id}/approve`;
      else if (modalAction === 'reject') url = `/api/warnings/${selectedWarning.id}/reject`;
      else if (modalAction === 'publish') url = `/api/warnings/${selectedWarning.id}/publish`;

      await api.post(url, { comment });
      await loadWarnings();
      setShowModal(false);
      setComment('');
      setSelectedWarning(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const counts = {
    all: warnings.length,
    pending_station: warnings.filter((w) => w.status === 'pending_station').length,
    pending_provincial: warnings.filter((w) => w.status === 'pending_provincial').length,
    pending_national: warnings.filter((w) => w.status === 'pending_national').length,
    approved: warnings.filter((w) => w.status === 'approved').length,
    published: warnings.filter((w) => w.status === 'published').length,
    rejected: warnings.filter((w) => w.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-seismic-text flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-seismic-orange" />
            预警审批中心
          </h1>
          <p className="text-sm text-seismic-text-muted mt-1">三级审批流程管理地震预警信息</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-seismic-text-muted" />
          <span className="text-sm text-seismic-text-muted">筛选:</span>
          <div className="flex gap-1">
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={clsx(
                  'px-3 py-1.5 text-xs rounded-lg transition-all',
                  filter === tab.key
                    ? 'bg-seismic-blue text-white shadow-glow-blue'
                    : 'bg-seismic-bg-card text-seismic-text-muted hover:text-seismic-text border border-seismic-border'
                )}
              >
                {tab.label}
                <span className="ml-1.5 opacity-70">({counts[tab.key]})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredWarnings.length === 0 ? (
          <DataCard>
            <div className="text-center py-12">
              <AlertTriangle className="w-12 h-12 text-seismic-text-dim mx-auto mb-4" />
              <p className="text-seismic-text-muted">暂无预警记录</p>
            </div>
          </DataCard>
        ) : (
          filteredWarnings.map((w) => (
            <DataCard key={w.id}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={clsx(
                      'px-2.5 py-1 text-xs font-bold rounded',
                      w.level === 1 && 'bg-seismic-red/20 text-seismic-red border border-seismic-red/30',
                      w.level === 2 && 'bg-seismic-orange/20 text-seismic-orange border border-seismic-orange/30',
                      w.level === 3 && 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30'
                    )}>
                      {w.level}级预警
                    </span>
                    <span className="px-2 py-1 text-xs bg-seismic-purple/10 text-seismic-purple rounded border border-seismic-purple/30">
                      {warningTypeLabel(w.type)}
                    </span>
                    <span className={clsx(
                      'px-2 py-1 text-xs rounded border',
                      w.status === 'rejected' && 'bg-seismic-red/10 text-seismic-red border-seismic-red/30',
                      w.status === 'published' && 'bg-seismic-green/10 text-seismic-green border-seismic-green/30',
                      w.status === 'approved' && 'bg-seismic-blue/10 text-seismic-blue border-seismic-blue/30',
                      w.status.startsWith('pending_') && 'bg-seismic-orange/10 text-seismic-orange border-seismic-orange/30'
                    )}>
                      <Clock className="w-3 h-3 inline mr-1" />
                      {warningStatusLabel(w.status)}
                    </span>
                    <span className="text-xs text-seismic-text-muted font-mono">ID: {w.id}</span>
                  </div>

                  <div className="mb-2">
                    <span className="text-lg font-semibold text-seismic-text">{w.region}</span>
                    <span className="text-sm text-seismic-text-muted ml-3">{w.description}</span>
                  </div>

                  <div className="flex flex-wrap gap-6 text-xs text-seismic-text-muted mb-4">
                    <span>触发值: <span className="text-seismic-orange font-mono">{w.triggerValue}</span> / 阈值: <span className="font-mono">{w.threshold}</span></span>
                    <span>生成时间: <span className="font-mono">{formatDateTime(w.createdAt)}</span></span>
                  </div>

                  <ApprovalSteps warning={w} compact />
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setSelectedWarning(w);
                      setShowModal(true);
                    }}
                    className="px-3 py-1.5 text-xs rounded-lg border border-seismic-border text-seismic-text-muted hover:text-seismic-blue hover:border-seismic-blue transition-colors flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    详情
                  </button>
                  {canApprove(w) && (
                    <button
                      onClick={() => {
                        setSelectedWarning(w);
                        setModalAction('approve');
                        setShowModal(true);
                      }}
                      className="px-3 py-1.5 text-xs rounded-lg bg-seismic-green text-white hover:shadow-glow-green transition-all flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      通过
                    </button>
                  )}
                  {canReject(w) && (
                    <button
                      onClick={() => {
                        setSelectedWarning(w);
                        setModalAction('reject');
                        setShowModal(true);
                      }}
                      className="px-3 py-1.5 text-xs rounded-lg bg-seismic-red text-white hover:shadow-glow-red transition-all flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      驳回
                    </button>
                  )}
                  {canPublish(w) && (
                    <button
                      onClick={() => {
                        setSelectedWarning(w);
                        setModalAction('publish');
                        setShowModal(true);
                      }}
                      className="px-3 py-1.5 text-xs rounded-lg bg-seismic-blue text-white hover:shadow-glow-blue transition-all flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      发布预警
                    </button>
                  )}
                </div>
              </div>

              {w.approvalHistory.length > 0 && (
                <div className="mt-4 pt-4 border-t border-seismic-border">
                  <div className="text-xs text-seismic-text-muted mb-2 font-medium">审批记录</div>
                  <div className="space-y-2">
                    {w.approvalHistory.map((record) => (
                      <div key={record.id} className="flex items-start gap-3 p-2 rounded bg-seismic-bg-secondary/30">
                        <div className={clsx(
                          'p-1 rounded mt-0.5',
                          record.action === 'approve' ? 'bg-seismic-green/20' : 'bg-seismic-red/20'
                        )}>
                          {record.action === 'approve' ? (
                            <Check className="w-3 h-3 text-seismic-green" />
                          ) : (
                            <X className="w-3 h-3 text-seismic-red" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="text-xs">
                            <span className="font-medium text-seismic-text">{record.userName}</span>
                            <span className="text-seismic-text-muted mx-2">({roleLabel(record.role)})</span>
                            <span className={record.action === 'approve' ? 'text-seismic-green' : 'text-seismic-red'}>
                              {record.action === 'approve' ? '审批通过' : '驳回'}
                            </span>
                          </div>
                          {record.comment && (
                            <p className="text-xs text-seismic-text-muted mt-0.5">意见: {record.comment}</p>
                          )}
                          <div className="text-[10px] text-seismic-text-dim mt-0.5 font-mono">{formatDateTime(record.timestamp)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </DataCard>
          ))
        )}
      </div>

      {showModal && selectedWarning && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-seismic-bg-card border border-seismic-border rounded-xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-seismic-text mb-4">
              {modalAction === 'approve' && '审批通过预警'}
              {modalAction === 'reject' && '驳回预警'}
              {modalAction === 'publish' && '发布预警'}
            </h3>
            <div className="mb-4 p-3 rounded-lg bg-seismic-bg-secondary/50 border border-seismic-border/50">
              <div className="text-sm text-seismic-text font-medium">{selectedWarning.region} - {selectedWarning.level}级预警</div>
              <div className="text-xs text-seismic-text-muted mt-1">{selectedWarning.description}</div>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-seismic-text-muted mb-2">审批意见</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="请输入审批意见..."
                className="input-field resize-none"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowModal(false);
                  setComment('');
                }}
                className="btn-outline"
              >
                取消
              </button>
              <button
                onClick={handleAction}
                disabled={loading}
                className={clsx(
                  'flex items-center gap-1.5',
                  modalAction === 'approve' && 'btn-success',
                  modalAction === 'reject' && 'btn-danger',
                  modalAction === 'publish' && 'btn-primary',
                  loading && 'opacity-50 cursor-not-allowed'
                )}
              >
                {loading ? '处理中...' : (
                  <>
                    <Check className="w-4 h-4" />
                    {modalAction === 'approve' && '确认通过'}
                    {modalAction === 'reject' && '确认驳回'}
                    {modalAction === 'publish' && '确认发布'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
