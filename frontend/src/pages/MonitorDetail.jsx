import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pause, Play, RefreshCw, Trash2 } from 'lucide-react';
import apiClient from '../api/client';
import AppShell from '../components/AppShell';
import LatencyChart from '../components/LatencyChart';
import StatusBadge from '../components/StatusBadge';

const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString();
};

export default function MonitorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);
  const [range, setRange] = useState('24h');
  const [error, setError] = useState('');
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [showAllChecks, setShowAllChecks] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      setError('');
      const res = await apiClient.get(`/monitors/${id}`);
      setData(res.data);
    } catch {
      setError('Monitor not found or failed to load.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
    const timer = setInterval(loadDetail, 15000);
    return () => clearInterval(timer);
  }, [loadDetail]);

  const chartData = useMemo(() => {
    if (!data?.checks) return [];
    const cutoffMs = range === '24h' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    return data.checks
      .filter((c) => now - new Date(c.checkedAt).getTime() <= cutoffMs)
      .slice(0, 20)
      .reverse()
      .map((c, idx) => ({
        key: `${c._id || idx}`,
        label: new Date(c.checkedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        latency: c.responseTimeMs,
        isUp: c.isUp,
        statusCode: c.statusCode,
      }));
  }, [data, range]);

  const handlePingNow = async () => {
    setPinging(true);
    try {
      await apiClient.post(`/monitors/${id}/ping`);
      await loadDetail();
    } finally {
      setPinging(false);
    }
  };

  const handleTogglePause = async () => {
    if (!data?.monitor) return;
    await apiClient.patch(`/monitors/${id}`, { isActive: !data.monitor.isActive });
    await loadDetail();
  };

  const handleDelete = async () => {
    if (!data?.monitor) return;
    if (!window.confirm(`Delete "${data.monitor.name}" and all associated logs?`)) return;
    await apiClient.delete(`/monitors/${id}`);
    navigate('/monitors');
  };

  const monitor = data?.monitor;
  const checks = data?.checks || [];
  const incidents = data?.incidents || [];
  const visibleIncidents = showAllIncidents ? incidents : incidents.slice(0, 10);
  const visibleChecks = showAllChecks ? checks : checks.slice(0, 10);

  return (
    <AppShell hasOpenIncidents={incidents.some((inc) => inc.status === 'open')}>
      {loading ? (
        <div className="bento-card empty-state">Loading monitor details...</div>
      ) : error || !monitor ? (
        <div className="bento-card">
          <p className="form-error" style={{ marginBottom: '12px' }}>{error || 'Monitor not found.'}</p>
          <Link to="/monitors" className="pill-btn pill-btn-subtle">
            <ArrowLeft size={15} />
            <span>Back to Monitors</span>
          </Link>
        </div>
      ) : (
        <>
          <div className="sub-header-row">
            <div className="sub-header-left">
              <Link to="/monitors" className="icon-circle-btn" aria-label="Back to monitors">
                <ArrowLeft size={17} />
              </Link>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h1 className="page-title">{monitor.name}</h1>
                  <span className="method-badge">{monitor.method}</span>
                  <StatusBadge status={monitor.currentStatus} pulse={monitor.currentStatus === 'up'} />
                </div>
                <p className="page-subtitle" style={{ overflowWrap: 'anywhere' }}>{monitor.url}</p>
              </div>
            </div>

            <div className="sub-header-actions">
              <button type="button" className="pill-btn pill-btn-primary" onClick={handlePingNow} disabled={pinging}>
                <RefreshCw size={15} />
                <span>{pinging ? 'Pinging...' : 'Ping Now'}</span>
              </button>
              <button type="button" className="pill-btn pill-btn-subtle" onClick={handleTogglePause}>
                {monitor.isActive ? <Pause size={15} /> : <Play size={15} />}
                <span>{monitor.isActive ? 'Pause' : 'Resume'}</span>
              </button>
              <button type="button" className="pill-btn pill-btn-danger" onClick={handleDelete}>
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            </div>
          </div>

          <div className="kpi-grid">
            <div className="bento-card bento-card-hover">
              <div className="mini-card-label">Uptime (24h)</div>
              <p className="hero-metric" style={{ fontSize: '28px', marginTop: '8px' }}>
                {monitor.uptime24h !== null && monitor.uptime24h !== undefined ? `${monitor.uptime24h}%` : '—'}
              </p>
            </div>
            <div className="bento-card bento-card-hover">
              <div className="mini-card-label">Avg Latency</div>
              <p className="hero-metric" style={{ fontSize: '28px', marginTop: '8px' }}>
                {monitor.avgLatencyMs ? `${monitor.avgLatencyMs}ms` : '—'}
              </p>
            </div>
            <div className="bento-card bento-card-hover">
              <div className="mini-card-label">Total Checks</div>
              <p className="hero-metric" style={{ fontSize: '28px', marginTop: '8px' }}>{checks.length}</p>
            </div>
            <div className="bento-card bento-card-hover">
              <div className="mini-card-label">Incidents</div>
              <p className="hero-metric" style={{ fontSize: '28px', marginTop: '8px' }}>{incidents.length}</p>
            </div>
          </div>

          <LatencyChart
            variant="area"
            data={chartData}
            avgLatencyMs={monitor.avgLatencyMs || 0}
            title="Response Latency"
            subtitle={`Recent check latency (${range})`}
            toggleOptions={['24h', '7d']}
            onRangeChange={setRange}
          />

          <div className="detail-split-grid" style={{ marginTop: 'var(--gap-grid)' }}>
            <section className="bento-card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Check History</h2>
                  <p className="card-subtitle">Latest 50 ping results</p>
                </div>
              </div>

              {checks.length === 0 ? (
                <div className="empty-state">No checks logged yet. Click Ping Now to run one.</div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>Code</th>
                        <th>Latency</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleChecks.map((check) => (
                        <tr key={check._id}>
                          <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                            {formatDateTime(check.checkedAt)}
                          </td>
                          <td>{check.statusCode ?? 'ERR'}</td>
                          <td style={{ fontWeight: 600 }}>{check.responseTimeMs}ms</td>
                          <td>
                            <StatusBadge
                              status={check.isUp ? 'up' : 'down'}
                              label={check.isUp ? 'UP' : 'DOWN'}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {checks.length > 10 && (
                    <div className="show-more-row">
                      <button
                        type="button"
                        className="pill-btn pill-btn-subtle"
                        onClick={() => setShowAllChecks((prev) => !prev)}
                      >
                        {showAllChecks ? 'Show less' : `Show all (${checks.length})`}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="bento-card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Incident History Log</h2>
                  <p className="card-subtitle">Opened after 2 consecutive failures</p>
                </div>
                <StatusBadge
                  status={incidents.some((i) => i.status === 'open') ? 'down' : 'up'}
                  label={`${incidents.length} total`}
                />
              </div>

              {incidents.length === 0 ? (
                <div className="empty-state">No incidents recorded for this monitor.</div>
              ) : (
                <>
                  <div className="stacked-list">
                    {visibleIncidents.map((incident) => (
                      <div key={incident._id} className="stacked-endpoint-item incident-card-item">
                        <div className="endpoint-meta">
                          <p className="endpoint-name">{incident.reason}</p>
                          <p className="endpoint-url">Started: {formatDateTime(incident.startedAt)}</p>
                          <p className="endpoint-url">
                            Resolved: {incident.resolvedAt ? formatDateTime(incident.resolvedAt) : 'Ongoing'}
                          </p>
                        </div>
                        <div className="endpoint-right">
                          <StatusBadge
                            status={incident.status === 'open' ? 'down' : 'up'}
                            label={incident.status === 'open' ? 'Open' : 'Resolved'}
                          />
                          <span className="endpoint-latency">
                            {incident.durationSeconds !== null ? `${incident.durationSeconds}s` : 'Active'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {incidents.length > 10 && (
                    <div className="show-more-row">
                      <button
                        type="button"
                        className="pill-btn pill-btn-subtle"
                        onClick={() => setShowAllIncidents((prev) => !prev)}
                      >
                        {showAllIncidents ? 'Show less' : `Show all (${incidents.length})`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}
    </AppShell>
  );
}
