import { Check, X, Clock, User } from 'lucide-react';
import { clsx } from 'clsx';
import type { Warning, WarningStatus, UserRole } from '../../shared/types';
import { roleLabel } from '../utils/format';

interface ApprovalStepsProps {
  warning: Warning;
  compact?: boolean;
}

const steps: Array<{ key: WarningStatus | 'start'; role: UserRole; label: string }> = [
  { key: 'pending_station', role: 'station', label: '台站值班员确认' },
  { key: 'pending_provincial', role: 'provincial', label: '省局复核' },
  { key: 'pending_national', role: 'national', label: '中国地震局批准' },
  { key: 'published', role: 'national', label: '发布预警' },
];

const statusOrder: WarningStatus[] = [
  'pending_station',
  'pending_provincial',
  'pending_national',
  'approved',
  'published',
];

function isStepCompleted(warningStatus: WarningStatus, stepKey: WarningStatus | 'start'): boolean {
  if (stepKey === 'start') return true;
  if (warningStatus === 'rejected') return false;
  const stepIdx = statusOrder.indexOf(stepKey as WarningStatus);
  const statusIdx = statusOrder.indexOf(warningStatus);
  if (warningStatus === 'approved') return stepIdx < 3;
  if (warningStatus === 'published') return true;
  return statusIdx > stepIdx;
}

function isStepCurrent(warningStatus: WarningStatus, stepKey: WarningStatus | 'start'): boolean {
  if (warningStatus === 'rejected' || warningStatus === 'approved' || warningStatus === 'published') {
    return false;
  }
  return warningStatus === stepKey;
}

export function ApprovalSteps({ warning, compact = false }: ApprovalStepsProps) {
  const isRejected = warning.status === 'rejected';
  const lastRecord = warning.approvalHistory[warning.approvalHistory.length - 1];

  return (
    <div className={clsx('w-full', compact ? 'py-2' : 'py-4')}>
      {isRejected && (
        <div className="mb-4 p-3 rounded-lg bg-seismic-red/10 border border-seismic-red/30 flex items-center gap-3">
          <X className="w-5 h-5 text-seismic-red" />
          <div>
            <div className="text-sm font-medium text-seismic-red">预警已驳回</div>
            {lastRecord && (
              <div className="text-xs text-seismic-text-muted mt-0.5">
                驳回人: {lastRecord.userName} ({roleLabel(lastRecord.role)}) · {lastRecord.comment}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex items-start relative">
        {steps.map((step, idx) => {
          const completed = isStepCompleted(warning.status, step.key);
          const current = isStepCurrent(warning.status, step.key);
          const approvalRecord = warning.approvalHistory.find(
            (r) =>
              r.role === step.role &&
              (step.key === 'published' ? r.action === 'approve' && warning.status === 'published' : r.action === 'approve')
          );

          return (
            <div key={step.key} className="flex-1 relative flex flex-col items-center">
              {idx < steps.length - 1 && (
                <div
                  className={clsx(
                    'absolute top-5 left-1/2 w-full h-0.5',
                    completed ? 'bg-seismic-green' : 'bg-seismic-border'
                  )}
                />
              )}

              <div
                className={clsx(
                  'relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all',
                  completed && 'bg-seismic-green border-seismic-green',
                  current && 'bg-seismic-blue border-seismic-blue animate-pulse shadow-glow-blue',
                  !completed && !current && 'bg-seismic-bg-card border-seismic-border'
                )}
              >
                {completed ? (
                  <Check className="w-5 h-5 text-white" />
                ) : current ? (
                  <Clock className="w-5 h-5 text-white" />
                ) : (
                  <User className={clsx('w-4 h-4', isRejected ? 'text-seismic-red/50' : 'text-seismic-text-dim')} />
                )}
              </div>

              <div className={clsx('mt-2 text-center', compact ? 'px-1' : 'px-2')}>
                <div
                  className={clsx(
                    'text-xs font-medium',
                    completed && 'text-seismic-green',
                    current && 'text-seismic-blue',
                    !completed && !current && 'text-seismic-text-dim'
                  )}
                >
                  {step.label}
                </div>
                <div className="text-[10px] text-seismic-text-muted mt-0.5">
                  {roleLabel(step.role)}
                </div>
                {approvalRecord && (
                  <div className="text-[10px] text-seismic-text-muted mt-1">
                    {approvalRecord.userName}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
