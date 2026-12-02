import { ShieldAlert } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface DisclaimerBannerProps {
  title?: string;
  message?: string;
  variant?: 'amber' | 'navy';
  className?: string;
}

export function DisclaimerBanner({
  title = 'Research Prototype — Demo Data Only (Not Clinically Validated)',
  message = 'All risk scores, quality-gate outputs, and SHAP/LIME visualizations in Phase 1 are simulated placeholders. CardioTrust is an academic decision-support prototype and must not be used for clinical diagnosis or patient management.',
  variant = 'amber',
  className,
}: DisclaimerBannerProps) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-relaxed',
        variant === 'amber'
          ? 'border-amber-200 bg-amber-50/70 text-amber-950'
          : 'border-navy-200 bg-navy-50/70 text-navy-950',
        className
      )}
    >
      <ShieldAlert
        className={cn(
          'mt-0.5 h-4 w-4 shrink-0',
          variant === 'amber' ? 'text-amber-700' : 'text-navy-700'
        )}
      />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 opacity-90">{message}</p>
      </div>
    </div>
  );
}
