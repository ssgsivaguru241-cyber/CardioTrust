import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type { RiskCategory } from '@/types/assessment';

export interface ProbabilityGaugeChartProps {
  probability: number;
  category: RiskCategory;
}

const CATEGORY_COLOR: Record<RiskCategory, string> = {
  low: '#0D9488',
  moderate: '#D97706',
  high: '#E11D48',
};

export function ProbabilityGaugeChart({
  probability,
  category,
}: ProbabilityGaugeChartProps) {
  const pct = Math.round(probability * 1000) / 10;
  const chartData = [
    { name: 'Risk', value: pct },
    { name: 'Remaining', value: Math.max(0, 100 - pct) },
  ];

  return (
    <div className="relative flex h-52 w-full items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="72%"
            startAngle={180}
            endAngle={0}
            innerRadius={74}
            outerRadius={98}
            paddingAngle={2}
            dataKey="value"
            stroke="none"
          >
            <Cell fill={CATEGORY_COLOR[category]} />
            <Cell fill="#E2E8F0" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center text-center">
        <span className="font-mono text-3xl font-bold tracking-tight text-navy-950 tabular-nums">
          {pct.toFixed(1)}%
        </span>
        <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          Demo Risk Score
        </span>
      </div>
    </div>
  );
}
