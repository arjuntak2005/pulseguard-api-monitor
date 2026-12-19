import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import apiClient from '../api/client';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';

export default function PublicStatus() {
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStatus = useCallback(async () => {
    try {
      const res = await apiClient.get('/status');
      setStatusData(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
    const timer = setInterval(loadStatus, 15000);
    return () => clearInterval(timer);
  }, [loadStatus]);

  const isOperational = statusData?.overallStatus !== 'partial_outage';
  const services = statusData?.services || [];
  const updatedLabel = statusData?.updatedAt
    ? new Date(statusData.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  return (
    <AppShell hasOpenIncidents={!isOperational}>
      <div className="sub-header-row">
        <div>
          <h1 className="page-title">System Status</h1>
          <p className="page-subtitle">Real-time health overview across all active API monitors.</p>
        </div>

        <div className="sub-header-actions">
          <span className="info-pill">
            <Clock size={14} />
            <span>Updated {updatedLabel}</span>
          </span>
          <button type="button" className="pill-btn pill-btn-subtle" onClick={loadStatus}>
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bento-card empty-state">Loading system status...</div>
      ) : (
        <>
          <div className="status-summary-grid">
            <section className="bento-card bento-card-hover status-summary-card">
              <div className="card-header" style={{ marginBottom: 0 }}>
                <span className="mini-card-label">Overall Status</span>
                {isOperational ? (
                  <CheckCircle2 size={18} color="var(--status-up)" />
                ) : (
                  <AlertTriangle size={18} color="var(--status-down)" />
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                <p className="hero-metric" style={{ fontSize: '26px' }}>
                  {isOperational ? 'Operational' : 'Partial Outage'}
                </p>
                <StatusBadge
                  status={isOperational ? 'up' : 'down'}
                  label={isOperational ? 'Healthy' : 'Degraded'}
                  pulse
                />
              </div>
            </section>

            <section className="bento-card bento-card-hover status-summary-card">
              <div className="mini-card-label">Healthy Services</div>
              <p className="hero-metric" style={{ fontSize: '26px' }}>
                {statusData?.operationalMonitors ?? 0}
                <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {' '}/ {statusData?.activeMonitors ?? 0}
                </span>
              </p>
            </section>

            <section className="bento-card bento-card-hover status-summary-card">
              <div className="mini-card-label">Active Incidents</div>
              <p className="hero-metric" style={{ fontSize: '26px' }}>
                {statusData?.openIncidents ?? 0}
              </p>
            </section>
          </div>

          <section className="bento-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Monitored Services</h2>
                <p className="card-subtitle">Select any service tile to open its detailed monitor view.</p>
              </div>
              <StatusBadge status="lime" label={`${services.length} Active`} />
            </div>

            {services.length === 0 ? (
              <div className="empty-state">No active services published yet.</div>
            ) : (
              <div className="stacked-list">
                {services.map((service) => {
                  const paddedChecks = Array.from({ length: 30 }, (_, idx) => {
                    const offset = 30 - service.recentChecks.length;
                    return idx >= offset ? service.recentChecks[idx - offset] : null;
                  });

                  return (
                    <Link
                      key={service._id}
                      to={`/monitors/${service._id}`}
                      className="status-service-row"
                    >
                      <div className="status-service-top">
                        <div className="endpoint-meta" style={{ minWidth: '180px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span className="endpoint-name">{service.name}</span>
                            <span className="method-badge">{service.method}</span>
                          </div>
                          <p className="endpoint-url">{service.url}</p>
                        </div>

                        <div className="endpoint-right" style={{ minWidth: '100px' }}>
                          <StatusBadge status={service.currentStatus} />
                          <span className="endpoint-latency">
                            {service.uptime24h !== null && service.uptime24h !== undefined
                              ? `${service.uptime24h}% uptime`
                              : 'Pending'}
                          </span>
                        </div>
                      </div>

                      <div className="uptime-track-wrap">
                        <div className="uptime-spark-strip" aria-label="Last 30 checks">
                          {paddedChecks.map((check, index) => (
                            <span
                              key={check?._id || `empty-${index}`}
                              className="uptime-spark-slot"
                            >
                              <span
                                className={`uptime-spark-bar${check ? (check.isUp ? ' up' : ' down') : ''}`}
                              />
                              <span className="spark-tooltip">
                                {check ? (
                                  <>
                                    <span className={check.isUp ? 'spark-tooltip-up' : 'spark-tooltip-down'}>
                                      {check.isUp ? 'UP' : 'DOWN'}
                                    </span>
                                    {` (${check.statusCode ?? 'ERR'}) · ${check.responseTimeMs}ms`}
                                  </>
                                ) : (
                                  'No check recorded'
                                )}
                              </span>
                            </span>
                          ))}
                        </div>
                        <div className="uptime-track-meta">
                          <span>Last 30 checks</span>
                          <span>{service.avgLatencyMs ? `${service.avgLatencyMs}ms avg` : '—'}</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </AppShell>
  );
}
