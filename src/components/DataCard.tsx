import { type ReactNode } from 'react';
import { clsx } from 'clsx';

interface DataCardProps {
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
  glow?: boolean;
}

export function DataCard({ title, subtitle, icon, children, className, actions, glow = false }: DataCardProps) {
  return (
    <div
      className={clsx(
        'data-card relative overflow-hidden',
        glow && 'border-seismic-blue shadow-glow-blue',
        className
      )}
    >
      <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-seismic-blue/50 to-transparent" />
      </div>

      {(title || icon || actions) && (
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="p-2 rounded-lg bg-seismic-blue/10 text-seismic-blue">
                {icon}
              </div>
            )}
            <div>
              {title && (
                <h3 className="text-sm font-semibold text-seismic-text">{title}</h3>
              )}
              {subtitle && (
                <p className="text-xs text-seismic-text-muted mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}

      <div>{children}</div>
    </div>
  );
}
