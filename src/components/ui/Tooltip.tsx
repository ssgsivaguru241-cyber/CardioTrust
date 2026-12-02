import React, { useId, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface TooltipProps {
  content: string;
  children?: React.ReactNode;
  position?: 'top' | 'bottom';
  className?: string;
}

export function Tooltip({
  content,
  children,
  position = 'top',
  className,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className={cn('relative inline-flex items-center', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={open ? tooltipId : undefined}
        aria-label={content}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center justify-center rounded-full text-slate-400 hover:text-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 transition-colors"
      >
        {children ?? <HelpCircle className="h-3.5 w-3.5" />}
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            'absolute left-1/2 z-40 w-60 -translate-x-1/2 rounded-lg border border-slate-700 bg-navy-950 px-3 py-2 text-xs font-normal leading-relaxed text-slate-100 shadow-lg pointer-events-none',
            position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
