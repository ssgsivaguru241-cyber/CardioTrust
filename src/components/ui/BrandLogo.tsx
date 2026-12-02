import { Activity } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface BrandLogoProps {
  collapsed?: boolean;
  tone?: 'light' | 'dark';
  className?: string;
}

export function BrandLogo({
  collapsed = false,
  tone = 'dark',
  className,
}: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs">
        <Activity className="h-5 w-5" />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              'text-base font-bold tracking-tight',
              tone === 'light' ? 'text-white' : 'text-navy-950'
            )}
          >
            Cardio<span className="text-teal-600">Trust</span>
          </span>
          <span
            className={cn(
              'mt-0.5 text-[10px] font-medium tracking-wide uppercase',
              tone === 'light' ? 'text-slate-300' : 'text-slate-500'
            )}
          >
            HybridTabNet-QC
          </span>
        </div>
      )}
    </div>
  );
}
