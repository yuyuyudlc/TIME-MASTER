import { useState, useMemo } from 'react';
import { ArrowUpDown, Filter } from 'lucide-react';
import { useAppStore } from '../../../../stores/useAppStore';
import { getTodayStr } from '../../../../utils/time';
import ProcessCard from '../../../../components/ProcessCard';
import type { SortBy } from '../../../../types';
import './style.css';

const sortLabels: Record<SortBy, string> = {
  focusToday: '今日时长',
  focusTotal: '总时长',
  name: '名称',
  runningToday: '运行时长',
};

export default function ProcessList() {
  const processes = useAppStore((s) => s.processes);
  const groups = useAppStore((s) => s.groups);
  const dailyRecords = useAppStore((s) => s.dailyRecords);

  const [sortBy, setSortBy] = useState<SortBy>('focusToday');
  const [filterGroupId, setFilterGroupId] = useState<number | null>(null);

  const today = getTodayStr();

  // 计算每个进程今日焦点时长
  const todayFocusMap = useMemo(() => {
    const map = new Map<string, number>();
    dailyRecords
      .filter((r) => r.date === today)
      .forEach((r) => {
        map.set(r.processName, (map.get(r.processName) ?? 0) + r.focusSeconds);
      });
    return map;
  }, [dailyRecords, today]);

  // 排序 & 筛选
  const sortedProcesses = useMemo(() => {
    let list = [...processes];

    if (filterGroupId !== null) {
      list = list.filter((p) => p.groupId === filterGroupId);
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
          return b.runningSeconds - a.runningSeconds;
        default:
          return 0;
      }
    });

    return list;
  }, [processes, sortBy, filterGroupId, todayFocusMap]);

  const maxTodaySeconds = useMemo(() => {
    let max = 0;
    todayFocusMap.forEach((v) => { if (v > max) max = v; });
    return max || 1;
  }, [todayFocusMap]);

  // 切换排序
  const cycleSortBy = () => {
    const keys: SortBy[] = ['focusToday', 'focusTotal', 'name'];
    const idx = keys.indexOf(sortBy);
    setSortBy(keys[(idx + 1) % keys.length]);
  };

  // 切换筛选
  const cycleFilter = () => {
    if (filterGroupId === null && groups.length > 0) {
      setFilterGroupId(groups[0].id);
    } else {
      const idx = groups.findIndex((g) => g.id === filterGroupId);
      if (idx < groups.length - 1) {
        setFilterGroupId(groups[idx + 1].id);
      } else {
        setFilterGroupId(null);
      }
    }
  };

  const filterLabel =
    filterGroupId === null
      ? '全部'
      : groups.find((g) => g.id === filterGroupId)?.name ?? '全部';

  return (
    <div>
      <div className="process-list-header">
        <h2 className="process-list-title">今日进程排行</h2>
        <div className="process-list-controls">
          <button className="process-list-sort" onClick={cycleSortBy}>
            <ArrowUpDown size={12} />
            {sortLabels[sortBy]}
          </button>
          <button className="process-list-filter" onClick={cycleFilter}>
            <Filter size={12} />
            {filterLabel}
          </button>
        </div>
      </div>

      <div className="process-list-items">
        {sortedProcesses.map((proc, i) => (
          <ProcessCard
            key={proc.id}
            process={proc}
            todayFocusSeconds={todayFocusMap.get(proc.processName) ?? 0}
            maxTodaySeconds={maxTodaySeconds}
            animationDelay={i * 60}
          />
        ))}
      </div>
    </div>
  );
}
