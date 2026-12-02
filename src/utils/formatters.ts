import type { QualityStatus, RiskCategory } from '@/types/assessment';

export function formatPercent(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatScore(value: number, decimals = 0): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getRiskLabel(category: RiskCategory): string {
  switch (category) {
    case 'low':
      return 'Low Risk';
    case 'moderate':
      return 'Moderate Risk';
    case 'high':
      return 'Elevated / High Risk';
  }
}

export function getQualityLabel(status: QualityStatus): string {
  switch (status) {
    case 'optimal':
      return 'Optimal Quality';
    case 'acceptable':
      return 'Acceptable Quality';
    case 'review_needed':
      return 'Review Needed';
  }
}
