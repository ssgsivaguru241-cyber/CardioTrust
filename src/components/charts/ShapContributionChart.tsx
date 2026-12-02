import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import type { FeatureContribution } from '@/types/assessment';

export interface ShapContributionChartProps {
  contributions: FeatureContribution[];
}

export function ShapContributionChart({
  contributions,
}: ShapContributionChartProps) {
  const chartData = contributions.map((item) => ({
    ...item,
    displayLabel: `${item.featureLabel} (${item.valueDisplay})`,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 8, right: 24, left: 20, bottom: 8 }}
          barSize={18}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: '#64748B', fontSize: 11 }}
            axisLine={{ stroke: '#CBD5E1' }}
            tickLine={false}
            tickFormatter={(val: number) => (val > 0 ? `+${val.toFixed(2)}` : val.toFixed(2))}
          />
          <YAxis
            type="category"
            dataKey="featureLabel"
            width={145}
            tick={{ fill: '#1E293B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine x={0} stroke="#64748B" strokeWidth={1.5} />
          <Tooltip
            cursor={{ fill: '#F8FAFC' }}
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
              fontSize: '12px',
            }}
            formatter={(value: number) => [
              `${value >= 0 ? '+' : ''}${value.toFixed(3)}`,
              'Mock SHAP Attribution',
            ]}
          />
          <Bar dataKey="shapValue" radius={[4, 4, 4, 4]}>
            {chartData.map((entry) => (
              <Cell
                key={entry.featureKey}
                fill={entry.shapValue >= 0 ? '#E11D48' : '#0D9488'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
