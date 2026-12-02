import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import type { DashboardSummary, RiskCategory } from '@/types/assessment';

const RISK_COLORS: Record<RiskCategory, string> = {
  low: '#0D9488',
  moderate: '#D97706',
  high: '#E11D48',
};

export interface RiskDistributionChartProps {
  data: DashboardSummary['riskDistribution'];
}

export function RiskDistributionChart({ data }: RiskDistributionChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
          barSize={44}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="category"
            tick={{ fill: '#475569', fontSize: 12 }}
            axisLine={{ stroke: '#CBD5E1' }}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#64748B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: '#F8FAFC' }}
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
              fontSize: '12px',
            }}
            formatter={(value: number, _name: string, props: { payload?: { percentage?: number } }) => [
              `${value} cases (${props.payload?.percentage ?? 0}%)`,
              'Demo Count',
            ]}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.key} fill={RISK_COLORS[entry.key]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
