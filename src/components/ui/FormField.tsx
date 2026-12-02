import React from 'react';
import { cn } from '@/utils/cn';
import { Tooltip } from './Tooltip';
import { Badge } from './Badge';

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  description?: string;
  tooltip?: string;
  unit?: string;
  clinicalReference?: string;
  isProvisional?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  required,
  error,
  description,
  tooltip,
  unit,
  clinicalReference,
  isProvisional,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800"
        >
          <span>{label}</span>
          {required && (
            <span className="text-rose-600" aria-hidden="true">
              *
            </span>
          )}
          {tooltip && <Tooltip content={tooltip} />}
          {isProvisional && (
            <Badge variant="navy" size="sm">
              Adaptable
            </Badge>
          )}
        </label>
        {unit && (
          <span className="font-mono text-[11px] font-medium text-slate-500">
            {unit}
          </span>
        )}
      </div>

      {children}

      {error ? (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : (
        (description || clinicalReference) && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs text-slate-500">
            {description && <span>{description}</span>}
            {clinicalReference && (
              <span className="font-mono text-[11px] text-slate-400">
                Ref: {clinicalReference}
              </span>
            )}
          </div>
        )
      )}
    </div>
  );
}
