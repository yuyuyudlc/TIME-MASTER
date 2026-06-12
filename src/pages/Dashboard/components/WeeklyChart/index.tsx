import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useAppStore } from '../../../../stores/useAppStore';
import { getRecentDays, formatDateShort, formatTime } from '../../../../utils/time';
import './style.css';

const chartVar = (name: string) => `var(${name})`;

export default function WeeklyChart() {
  const dailyRecords = useAppStore((s) => s.dailyRecords);

  const data = useMemo(() => {
    const days = getRecentDays(7);
    return days.map((day) => {
      const total = dailyRecords
        .filter((r) => r.date === day)
        .reduce((sum, r) => sum + r.focusSeconds, 0);
      return {
        date: formatDateShort(day),
        hours: +(total / 3600).toFixed(1),
        totalSeconds: total,
      };
    });
  }, [dailyRecords]);

  return (
    <div className="weekly-chart">
      <h2 className="weekly-chart-header">最近 7 天趋势</h2>
      <div className="weekly-chart-container">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={chartVar('--chart-grid')}
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: chartVar('--chart-tick'), fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: chartVar('--chart-tick-muted'), fontSize: 11 }}
              tickFormatter={(v) => `${v}h`}
            />
            <Tooltip
              cursor={{ fill: chartVar('--bg-card-hover') }}
              contentStyle={{
                background: chartVar('--chart-tooltip-bg'),
                border: `1px solid ${chartVar('--chart-tooltip-border')}`,
                borderRadius: '8px',
                color: chartVar('--chart-tooltip-text'),
                fontSize: '12px',
                backdropFilter: 'blur(16px)',
              }}
              formatter={(value, _name, props) => {
                const numericValue = typeof value === 'number' ? value : Number(value ?? 0);
                const payload = props.payload as { totalSeconds?: number } | undefined;
                const secs = payload?.totalSeconds ?? numericValue * 3600;
                return [formatTime(Math.round(secs)), '焦点时长'];
              }}
            />
            <Bar
              dataKey="hours"
              fill="url(#barGradient)"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartVar('--chart-start')} />
                <stop offset="100%" stopColor={chartVar('--chart-end')} />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
