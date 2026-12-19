import { Link } from 'react-router-dom';
import { ArrowUpRight, Globe, Server } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function StackedEndpoints({ monitors = [] }) {
  const topMonitors = monitors.slice(0, 3);

  return (
    <section className="bento-card bento-card-hover stacked-card-layout">
      <div className="card-header">
        <div>
          <h2 className="card-title">Top Services</h2>
          <p className="card-subtitle">Priority API endpoints</p>
        </div>
        <Link to="/monitors" className="icon-circle-btn" title="View all monitors" aria-label="View all monitors">
          <ArrowUpRight size={17} />
        </Link>
      </div>

      {topMonitors.length === 0 ? (
        <div className="empty-state">No monitors added yet. Click + New Monitor to start.</div>
      ) : (
        <div className="stacked-list">
          {topMonitors.map((monitor, index) => {
            const uptimeText = monitor.uptime24h !== null && monitor.uptime24h !== undefined
              ? `+${monitor.uptime24h}%`
              : 'Pending';
            const latencyText = monitor.avgLatencyMs ? `${monitor.avgLatencyMs}ms` : '—';
            const Icon = index % 2 === 0 ? Globe : Server;

            return (
              <Link
                key={monitor._id}
                to={`/monitors/${monitor._id}`}
                className="stacked-endpoint-item"
              >
                <div className="endpoint-icon-box">
                  <Icon size={18} />
                </div>
                <div className="endpoint-meta">
                  <p className="endpoint-name">{monitor.name}</p>
                  <p className="endpoint-url">
                    {monitor.method} · {monitor.url.replace(/^https?:\/\//, '')}
                  </p>
                </div>
                <div className="endpoint-right">
                  <StatusBadge
                    status={monitor.currentStatus === 'down' ? 'down' : 'lime'}
                    label={uptimeText}
                  />
                  <span className="endpoint-latency">{latencyText}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
