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
              stroke="rgba(255,255,255,0.04)"
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#8b8b9e', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#5a5a6e', fontSize: 11 }}
              tickFormatter={(v) => `${v}h`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              contentStyle={{
                background: '#1a1a26',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#e8e8ed',
                fontSize: '12px',
              }}
              formatter={(value: number, _name: string, props: { payload?: { totalSeconds?: number } }) => {
                const secs = props.payload?.totalSeconds ?? value * 3600;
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
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
