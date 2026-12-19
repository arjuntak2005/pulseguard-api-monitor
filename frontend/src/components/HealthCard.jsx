import { useNavigate } from 'react-router-dom';
import { Bell, Download, PauseCircle, RefreshCw } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function HealthCard({
  uptimePct = null,
  activeCount = 0,
  operationalCount = 0,
  openIncidents = 0,
  onPingAll,
  onPauseAll,
  onExportLogs,
  isBusy = false,
}) {
  const navigate = useNavigate();
  const isHealthy = openIncidents === 0;
  const displayUptime = uptimePct !== null ? `${uptimePct}%` : '—';

  return (
    <section className="bento-card bento-card-hover health-card-layout">
      <div>
        <div className="card-header" style={{ marginBottom: '12px' }}>
          <div>
            <h2 className="card-title">Overall Health</h2>
            <p className="card-subtitle">Global 24-hour availability</p>
          </div>
          <StatusBadge
            status={isHealthy ? 'up' : 'down'}
            label={isHealthy ? 'All Systems Healthy' : `${openIncidents} Outage`}
            pulse
          />
        </div>

        <p className="hero-metric">{displayUptime} <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Uptime</span></p>
      </div>

      <div className="quick-actions-row">
        <button type="button" className="quick-action-btn" onClick={onPingAll} disabled={isBusy}>
          <RefreshCw size={16} />
          <span>Ping All</span>
        </button>
        <button type="button" className="quick-action-btn" onClick={onPauseAll} disabled={isBusy}>
          <PauseCircle size={16} />
          <span>Pause All</span>
        </button>
        <button type="button" className="quick-action-btn" onClick={onExportLogs}>
          <Download size={16} />
          <span>Export</span>
        </button>
        <button type="button" className="quick-action-btn" onClick={() => navigate('/settings')}>
          <Bell size={16} />
          <span>Settings</span>
        </button>
      </div>

      <div className="health-mini-grid">
        <div className="health-mini-card">
          <div className="mini-card-label">Active Monitors</div>
          <div className="mini-card-value">{operationalCount} / {activeCount}</div>
        </div>
        <div className="health-mini-card">
          <div className="mini-card-label">Cost (Open Source)</div>
          <div className="mini-card-value">$0.00</div>
        </div>
      </div>
    </section>
  );
}
