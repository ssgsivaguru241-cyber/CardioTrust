import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import type { DashboardSummary } from '@/types/assessment';

export interface WeeklyTrendChartProps {
  data: DashboardSummary['weeklyTrend'];
}

export function WeeklyTrendChart({ data }: WeeklyTrendChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
        >
          <defs>
            <linearGradient id="qualityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0D9488" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#475569', fontSize: 12 }}
            axisLine={{ stroke: '#CBD5E1' }}
            tickLine={false}
          />
          <YAxis
            domain={[60, 100]}
            tick={{ fill: '#64748B', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            unit="%"
          />
          <Tooltip
            contentStyle={{
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
              fontSize: '12px',
            }}
            formatter={(value: number) => [`${value}%`, 'Avg Quality Score']}
          />
          <Area
            type="monotone"
            dataKey="avgQuality"
            stroke="#0D9488"
            strokeWidth={2.5}
            fill="url(#qualityFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
