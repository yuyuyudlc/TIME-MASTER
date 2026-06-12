import { useState, useMemo } from 'react';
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

interface DailyChartProps {
  processName: string;
}

const ranges = [
  { label: '7天', days: 7 },
  { label: '30天', days: 30 },
  { label: '全部', days: 90 },
];

export default function DailyChart({ processName }: DailyChartProps) {
  const dailyRecords = useAppStore((s) => s.dailyRecords);
  const [rangeIdx, setRangeIdx] = useState(0);

  const data = useMemo(() => {
    const days = getRecentDays(ranges[rangeIdx].days);
    return days.map((day) => {
      const record = dailyRecords.find(
        (r) => r.processName === processName && r.date === day
      );
      const focusSecs = record?.focusSeconds ?? 0;
      return {
        date: formatDateShort(day),
        hours: +(focusSecs / 3600).toFixed(2),
        totalSeconds: focusSecs,
      };
    });
  }, [dailyRecords, processName, rangeIdx]);

  return (
    <div className="daily-chart">
      <div className="daily-chart-header">
        <h3 className="daily-chart-title">每日焦点时长</h3>
        <div className="daily-chart-range">
          {ranges.map((r, i) => (
            <button
              key={r.label}
              className={`daily-chart-range-btn ${i === rangeIdx ? 'active' : ''}`}
              onClick={() => setRangeIdx(i)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div className="daily-chart-container">
        <ResponsiveContainer width="100%" height={220}>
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
              tick={{ fill: chartVar('--chart-tick'), fontSize: 10 }}
              interval={ranges[rangeIdx].days > 14 ? Math.floor(ranges[rangeIdx].days / 7) - 1 : 0}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: chartVar('--chart-tick-muted'), fontSize: 10 }}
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
              fill="url(#dailyGradient)"
              radius={[3, 3, 0, 0]}
              maxBarSize={32}
            />
            <defs>
              <linearGradient id="dailyGradient" x1="0" y1="0" x2="0" y2="1">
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
