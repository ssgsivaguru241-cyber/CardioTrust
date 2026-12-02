import { Badge } from '@/components/ui/Badge';
import type { QualityStatus, RiskCategory } from '@/types/assessment';
import { getQualityLabel, getRiskLabel } from '@/utils/formatters';

export function RiskCategoryBadge({ category }: { category: RiskCategory }) {
  const variant =
    category === 'high'
      ? 'danger'
      : category === 'moderate'
        ? 'warning'
        : 'success';

  return (
    <Badge variant={variant} dot>
      {getRiskLabel(category)}
    </Badge>
  );
}

export function QualityStatusBadge({
  status,
  score,
}: {
  status: QualityStatus;
  score?: number;
}) {
  const variant =
    status === 'optimal'
      ? 'teal'
      : status === 'acceptable'
        ? 'warning'
        : 'danger';

  return (
    <Badge variant={variant}>
      {getQualityLabel(status)}
      {score !== undefined ? ` · ${score}%` : ''}
    </Badge>
  );
}
