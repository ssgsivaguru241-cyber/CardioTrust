import React from 'react';
import { cn } from '@/utils/cn';
import { Badge } from './Badge';

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  headerRight?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  subtitle,
  badgeText,
  headerRight,
  footer,
  children,
  className,
}: ChartCardProps) {
  return (
    <section
      className={cn(
        'flex flex-col rounded-xl border border-slate-200/80 bg-white shadow-card',
        className
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-navy-950">{title}</h2>
            {badgeText && (
              <Badge variant="neutral" size="sm">
                {badgeText}
              </Badge>
            )}
          </div>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </header>

      <div className="flex-1 p-5">{children}</div>

      {footer && (
        <footer className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500 rounded-b-xl">
          {footer}
        </footer>
      )}
    </section>
  );
}
