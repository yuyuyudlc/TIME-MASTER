import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderOpen, Settings } from 'lucide-react';
import './style.css';

const navItems = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard },
  { path: '/groups', label: '分组', icon: FolderOpen },
  { path: '/settings', label: '设置', icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo" title="TIME MASTER">
        <div className="sidebar-logo-icon" aria-hidden="true" />
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              title={item.label}
            >
              <span className="sidebar-nav-icon">
                <Icon size={20} />
              </span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
