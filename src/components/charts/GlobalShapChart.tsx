import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { GlobalShapFeature } from '@/types/explainability';

export interface GlobalShapChartProps {
  features: GlobalShapFeature[];
}

export function GlobalShapChart({ features }: GlobalShapChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={features}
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
          />
          <YAxis
            type="category"
            dataKey="featureLabel"
            width={155}
            tick={{ fill: '#1E293B', fontSize: 12 }}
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
            formatter={(value: number) => [value.toFixed(3), 'Mean |SHAP| (Mock)']}
          />
          <Bar dataKey="meanAbsShap" fill="#102A43" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
