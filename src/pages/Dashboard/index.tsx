import { useState } from 'react';
import { Plus } from 'lucide-react';
import StatCards from './components/StatCards';
import ProcessList from './components/ProcessList';
import WeeklyChart from './components/WeeklyChart';
import AddProcessModal from './components/AddProcessModal';
import './style.css';

export default function Dashboard() {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-title">今日概览</h1>
        <button className="dashboard-add-btn" onClick={() => setShowAddModal(true)}>
          <Plus size={16} />
          添加进程
        </button>
      </div>

      <StatCards />
      <ProcessList />
      <WeeklyChart />

      <AddProcessModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
    </div>
  );
}
