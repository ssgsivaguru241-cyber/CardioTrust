import React from 'react';
import { cn } from '@/utils/cn';
import { Badge, type BadgeVariant } from './Badge';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  badgeText?: string;
  badgeVariant?: BadgeVariant;
  accent?: 'teal' | 'navy' | 'amber' | 'rose' | 'emerald';
  className?: string;
}

const ACCENT_ICON_BG: Record<NonNullable<StatCardProps['accent']>, string> = {
  teal: 'bg-teal-50 text-teal-700 border-teal-100',
  navy: 'bg-navy-50 text-navy-800 border-navy-100',
  amber: 'bg-amber-50 text-amber-700 border-amber-100',
  rose: 'bg-rose-50 text-rose-700 border-rose-100',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  badgeText,
  badgeVariant = 'neutral',
  accent = 'teal',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200/80 bg-white p-5 shadow-card transition-shadow duration-200 hover:shadow-card-hover',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-navy-950 tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
            ACCENT_ICON_BG[accent]
          )}
        >
          {icon}
        </div>
      </div>

      {(subtitle || badgeText) && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {subtitle && (
            <span className="text-xs text-slate-500">{subtitle}</span>
          )}
          {badgeText && (
            <Badge variant={badgeVariant} size="sm">
              {badgeText}
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
