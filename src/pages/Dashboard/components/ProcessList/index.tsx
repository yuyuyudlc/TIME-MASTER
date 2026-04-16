import { useMemo, useState } from 'react';
import { ArrowUpDown, Filter } from 'lucide-react';
import { useAppStore } from '../../../../stores/useAppStore';
import { getTodayStr } from '../../../../utils/time';
import ProcessCard from '../../../../components/ProcessCard';
import Select from '../../../../components/Select';
import type { SelectOption } from '../../../../components/Select';
import type { ProcessRecord, SortBy } from '../../../../types';
import './style.css';

const sortOptions: SelectOption<SortBy>[] = [
  { value: 'focusToday', label: '今日时长' },
  { value: 'focusTotal', label: '总时长' },
  { value: 'name', label: '名称' },
  { value: 'runningToday', label: '运行时长' },
];

function getMetricSeconds(
  process: ProcessRecord,
  sortBy: SortBy,
  todayFocusMap: Map<string, number>,
  todayRunningMap: Map<string, number>,
) {
  switch (sortBy) {
    case 'focusToday':
      return todayFocusMap.get(process.processName) ?? 0;
    case 'focusTotal':
      return process.focusSeconds;
    case 'runningToday':
      return todayRunningMap.get(process.processName) ?? 0;
    case 'name':
    default:
      return todayFocusMap.get(process.processName) ?? 0;
  }
}

export default function ProcessList() {
  const processes = useAppStore((s) => s.processes);
  const groups = useAppStore((s) => s.groups);
  const dailyRecords = useAppStore((s) => s.dailyRecords);

  const [sortBy, setSortBy] = useState<SortBy>('focusToday');
  const [filterGroupId, setFilterGroupId] = useState<string>('__all__');

  const today = getTodayStr();

  const todayFocusMap = useMemo(() => {
    const map = new Map<string, number>();
    dailyRecords
      .filter((r) => r.date === today)
      .forEach((r) => {
        map.set(r.processName, (map.get(r.processName) ?? 0) + r.focusSeconds);
      });
    return map;
  }, [dailyRecords, today]);

  const todayRunningMap = useMemo(() => {
    const map = new Map<string, number>();
    dailyRecords
      .filter((r) => r.date === today)
      .forEach((r) => {
        map.set(r.processName, (map.get(r.processName) ?? 0) + r.runningSeconds);
      });
    return map;
  }, [dailyRecords, today]);

  const filterOptions: SelectOption<string>[] = useMemo(() => {
    return [
      { value: '__all__', label: '全部' },
      ...groups.map((g) => ({
        value: String(g.id),
        label: `${g.icon} ${g.name}`,
      })),
    ];
  }, [groups]);

  const sortedProcesses = useMemo(() => {
    let list = [...processes];

    if (filterGroupId !== '__all__') {
      const groupIdNum = Number(filterGroupId);
      list = list.filter((p) => p.groupId === groupIdNum);
    }

    list.sort((a, b) => {
      switch (sortBy) {
        case 'focusToday':
          return (todayFocusMap.get(b.processName) ?? 0) - (todayFocusMap.get(a.processName) ?? 0);
        case 'focusTotal':
          return b.focusSeconds - a.focusSeconds;
        case 'name':
          return (a.displayName || a.processName).localeCompare(b.displayName || b.processName);
        case 'runningToday':
          return (todayRunningMap.get(b.processName) ?? 0) - (todayRunningMap.get(a.processName) ?? 0);
        default:
          return 0;
      }
    });

    return list;
  }, [processes, sortBy, filterGroupId, todayFocusMap, todayRunningMap]);

  const maxMetricSeconds = useMemo(() => {
    let max = 0;

    sortedProcesses.forEach((process) => {
      const seconds = getMetricSeconds(process, sortBy, todayFocusMap, todayRunningMap);
      if (seconds > max) {
        max = seconds;
      }
    });

    return max || 1;
  }, [sortedProcesses, sortBy, todayFocusMap, todayRunningMap]);

  return (
    <div>
      <div className="process-list-header">
        <h2 className="process-list-title">今日进程排行</h2>
        <div className="process-list-controls">
          <Select<SortBy>
            options={sortOptions}
            value={sortBy}
            onChange={setSortBy}
            icon={<ArrowUpDown size={12} />}
            variant="compact"
            id="process-sort-select"
          />
          <Select<string>
            options={filterOptions}
            value={filterGroupId}
            onChange={setFilterGroupId}
            icon={<Filter size={12} />}
            variant="compact"
            id="process-filter-select"
          />
        </div>
      </div>

      <div className="process-list-items">
        {sortedProcesses.map((proc, i) => (
          <ProcessCard
            key={proc.id}
            process={proc}
            todayFocusSeconds={todayFocusMap.get(proc.processName) ?? 0}
            todayRunningSeconds={todayRunningMap.get(proc.processName) ?? 0}
            metricSeconds={getMetricSeconds(proc, sortBy, todayFocusMap, todayRunningMap)}
            maxMetricSeconds={maxMetricSeconds}
            sortBy={sortBy}
            animationDelay={i * 60}
          />
        ))}
      </div>
    </div>
  );
}
