import { NavLink } from 'react-router-dom';
import { LayoutGrid, Activity, AlertTriangle, Globe, Settings } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutGrid, end: true },
  { to: '/monitors', label: 'Monitors', icon: Activity },
  { to: '/incidents', label: 'Incidents', icon: AlertTriangle },
  { to: '/status', label: 'Public Status Page', icon: Globe },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function SidebarRail({ hasOpenIncidents = false }) {
  return (
    <aside className="sidebar-rail" aria-label="Primary icon navigation">
      <nav className="rail-group">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            aria-label={label}
            className={({ isActive }) => `rail-icon-link${isActive ? ' active' : ''}`}
          >
            <Icon size={20} strokeWidth={2} />
          </NavLink>
        ))}
      </nav>

      <div className="rail-bottom-status">
        <div
          className="system-status-indicator"
          title={hasOpenIncidents ? 'Active incidents detected' : 'All systems operational'}
        >
          <span
            className="status-dot status-dot-pulse"
            style={{
              backgroundColor: hasOpenIncidents ? 'var(--status-down)' : 'var(--status-up)',
            }}
          />
        </div>
      </div>
    </aside>
  );
}
