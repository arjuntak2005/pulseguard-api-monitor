import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, Bell, Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/monitors', label: 'Monitors' },
  { to: '/incidents', label: 'Incidents' },
  { to: '/status', label: 'Status Page' },
  { to: '/settings', label: 'Settings' },
];

export default function TopNavbar({ hasOpenIncidents = false }) {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = searchValue.trim();
    if (query) {
      navigate(`/monitors?q=${encodeURIComponent(query)}`);
    } else {
      navigate('/monitors');
    }
  };

  return (
    <header className="top-navbar">
      <NavLink to="/" className="brand-link" aria-label="PulseGuard Home">
        <span className="brand-logo-box">
          <Activity size={20} strokeWidth={2.5} />
        </span>
        <span>PulseGuard</span>
      </NavLink>

      <nav className="nav-pills" aria-label="Primary navigation">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `nav-pill${isActive ? ' active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="navbar-utilities">
        <form className="search-popover nav-search-wrap" onSubmit={handleSearchSubmit}>
          <Search size={14} className="nav-search-icon" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search monitors..."
            className="nav-search-input"
            aria-label="Search monitors"
          />
        </form>

        <button
          type="button"
          className="icon-circle-btn"
          onClick={() => navigate('/incidents')}
          title="View incidents"
          aria-label="View incidents"
        >
          <Bell size={17} strokeWidth={2} />
          <span className={`bell-dot${hasOpenIncidents ? ' has-alerts' : ''}`} />
        </button>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>

        <div className="workspace-avatar" title="PulseGuard Workspace" aria-hidden="true">
          PG
        </div>
      </div>
    </header>
  );
}
