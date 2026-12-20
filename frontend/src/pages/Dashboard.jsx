import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Plus, ShieldCheck } from 'lucide-react';
import apiClient from '../api/client';
import AppShell from '../components/AppShell';
import StackedEndpoints from '../components/StackedEndpoints';
import LatencyChart from '../components/LatencyChart';
import HealthCard from '../components/HealthCard';
import AddMonitorModal from '../components/AddMonitorModal';
import StatusBadge from '../components/StatusBadge';
import CustomSelect from '../components/CustomSelect';

const formatTime = (value) => {
  if (!value) return 'Never';
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const formatDatePill = () => {
  return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [monitors, setMonitors] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [chartRange, setChartRange] = useState('Hourly');
  const [historyFilter, setHistoryFilter] = useState('all');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [monitorsRes, incidentsRes] = await Promise.all([
        apiClient.get('/monitors'),
        apiClient.get('/incidents'),
      ]);
      setMonitors(monitorsRes.data);
      setIncidents(incidentsRes.data);
    } catch {
      setError('Unable to reach backend API. The server may still be waking up—please try again in a moment.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 15000);
    return () => clearInterval(timer);
  }, [loadData]);

  const openIncidents = useMemo(
    () => incidents.filter((item) => item.status === 'open'),
    [incidents]
  );

  const resolvedIncidents = useMemo(
    () => incidents.filter((item) => item.status === 'resolved').slice(0, 3),
    [incidents]
  );

  const activeMonitors = useMemo(
    () => monitors.filter((m) => m.isActive),
    [monitors]
  );

  const operationalCount = useMemo(
    () => activeMonitors.filter((m) => m.currentStatus !== 'down').length,
    [activeMonitors]
  );

  const avgLatencyMs = useMemo(() => {
    const withLatency = monitors.filter((m) => m.avgLatencyMs > 0);
    if (withLatency.length === 0) return 0;
    const sum = withLatency.reduce((acc, m) => acc + m.avgLatencyMs, 0);
    return Math.round(sum / withLatency.length);
  }, [monitors]);

  const overallUptime = useMemo(() => {
    const withUptime = monitors.filter((m) => m.uptime24h !== null && m.uptime24h !== undefined);
    if (withUptime.length === 0) return null;
    const sum = withUptime.reduce((acc, m) => acc + m.uptime24h, 0);
    return Number((sum / withUptime.length).toFixed(2));
  }, [monitors]);

  const chartData = useMemo(() => {
    const limit = chartRange === 'Hourly' ? 8 : 14;
    return monitors
      .filter((m) => m.avgLatencyMs > 0 || m.lastResponseTimeMs !== null)
      .slice(0, limit)
      .map((m) => ({
        label: m.name.length > 10 ? `${m.name.slice(0, 10)}…` : m.name,
        latency: m.lastResponseTimeMs ?? m.avgLatencyMs ?? 0,
      }));
  }, [monitors, chartRange]);

  const filteredHistory = useMemo(() => {
    return monitors.filter((m) => {
      if (historyFilter === 'up') return m.currentStatus === 'up';
      if (historyFilter === 'down') return m.currentStatus === 'down';
      return true;
    });
  }, [monitors, historyFilter]);

  const handleCreateMonitor = async (payload) => {
    const created = await apiClient.post('/monitors', payload);
    await apiClient.post(`/monitors/${created.data._id}/ping`);
    await loadData();
  };

  const handlePingAll = async () => {
    if (activeMonitors.length === 0) return;
    setBusy(true);
    try {
      await Promise.allSettled(
        activeMonitors.map((m) => apiClient.post(`/monitors/${m._id}/ping`))
      );
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const handlePauseAll = async () => {
    if (activeMonitors.length === 0) return;
    setBusy(true);
    try {
      await Promise.allSettled(
        activeMonitors.map((m) => apiClient.patch(`/monitors/${m._id}`, { isActive: false }))
      );
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const handleExportLogs = () => {
    const blob = new Blob([JSON.stringify({ monitors, incidents }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pulseguard-snapshot.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell hasOpenIncidents={openIncidents.length > 0}>
      <div className="sub-header-row">
        <div className="sub-header-left">
          <div>
            <h1 className="page-title">Hello, Developer</h1>
            <p className="page-subtitle">Real-time API uptime, latency, and incident monitoring overview.</p>
          </div>
        </div>

        <div className="sub-header-actions">
          <span className="info-pill">
            <ShieldCheck size={15} />
            <span>Developer Tier</span>
          </span>
          <span className="info-pill">
            <Calendar size={15} />
            <span>{formatDatePill()}</span>
          </span>
          <button type="button" className="pill-btn pill-btn-lime" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} />
            <span>New Monitor</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bento-card" style={{ marginBottom: '20px', borderColor: 'var(--status-down)' }}>
          <p style={{ margin: 0, color: 'var(--status-down)', fontSize: '13px', fontWeight: 500 }}>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="bento-card empty-state">Loading dashboard metrics...</div>
      ) : (
        <>
          <div className="bento-grid-main">
            <StackedEndpoints monitors={monitors} />

            <LatencyChart
              data={chartData}
              avgLatencyMs={avgLatencyMs}
              title="API Latency & Uptime"
              subtitle={`Showing ${chartRange.toLowerCase()} monitor averages`}
              toggleOptions={['Hourly', '24 Hours']}
              onRangeChange={setChartRange}
            />

            <HealthCard
              uptimePct={overallUptime}
              activeCount={activeMonitors.length}
              operationalCount={operationalCount}
              openIncidents={openIncidents.length}
              onPingAll={handlePingAll}
              onPauseAll={handlePauseAll}
              onExportLogs={handleExportLogs}
              isBusy={busy}
            />
          </div>

          <div className="bento-grid-lower">
            <section className="bento-card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Recent Check History</h2>
                  <p className="card-subtitle">Latest status snapshot across monitored endpoints</p>
                </div>
                <CustomSelect
                  value={historyFilter}
                  onChange={setHistoryFilter}
                  ariaLabel="Filter recent checks"
                  options={[
                    { value: 'all', label: 'Recent: All' },
                    { value: 'up', label: 'Operational' },
                    { value: 'down', label: 'Down' },
                  ]}
                />
              </div>

              {filteredHistory.length === 0 ? (
                <div className="empty-state">No matching monitor checks yet.</div>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Endpoint Name</th>
                        <th>Method</th>
                        <th>Last Checked</th>
                        <th>Latency</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(showAllHistory ? filteredHistory : filteredHistory.slice(0, 10)).map((monitor) => (
                        <tr
                          key={monitor._id}
                          className="clickable-row"
                          onClick={() => navigate(`/monitors/${monitor._id}`)}
                        >
                          <td style={{ fontWeight: 600 }}>{monitor.name}</td>
                          <td><span className="method-badge">{monitor.method}</span></td>
                          <td style={{ color: 'var(--text-secondary)' }}>{formatTime(monitor.lastCheckedAt)}</td>
                          <td style={{ fontWeight: 600 }}>
                            {monitor.lastResponseTimeMs !== null ? `${monitor.lastResponseTimeMs}ms` : '—'}
                          </td>
                          <td>
                            <StatusBadge
                              status={monitor.currentStatus}
                              label={
                                monitor.lastStatusCode
                                  ? `${monitor.lastStatusCode} ${monitor.currentStatus === 'up' ? 'OK' : 'ERR'}`
                                  : monitor.currentStatus
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredHistory.length > 10 && (
                    <div className="show-more-row">
                      <button
                        type="button"
                        className="pill-btn pill-btn-subtle"
                        onClick={() => setShowAllHistory((prev) => !prev)}
                      >
                        {showAllHistory ? 'Show less' : `Show all (${filteredHistory.length})`}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="bento-card bento-card-hover">
              <div className="card-header" style={{ marginBottom: '12px' }}>
                <div>
                  <h2 className="card-title">Active Incident Alerts</h2>
                  <p className="card-subtitle">Automated 2-failure debounce</p>
                </div>
                <StatusBadge
                  status={openIncidents.length === 0 ? 'up' : 'down'}
                  label={openIncidents.length === 0 ? '100% Operational' : 'Attention'}
                />
              </div>

              <p className="hero-metric" style={{ fontSize: '26px', marginBottom: '12px' }}>
                {openIncidents.length} <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Active Incidents</span>
              </p>

              {openIncidents.length > 0 ? (
                <div className="stacked-list" style={{ gap: '8px' }}>
                  {openIncidents.slice(0, 2).map((inc) => (
                    <Link
                      key={inc._id}
                      to="/incidents"
                      className="stacked-endpoint-item"
                      style={{ padding: '10px 12px' }}
                    >
                      <div className="endpoint-meta">
                        <p className="endpoint-name" style={{ fontSize: '13px' }}>
                          {inc.monitorId?.name || 'Service'}
                        </p>
                        <p className="endpoint-url">{inc.reason}</p>
                      </div>
                      <StatusBadge status="down" label="Open" />
                    </Link>
                  ))}
                </div>
              ) : resolvedIncidents.length > 0 ? (
                <div className="stacked-list" style={{ gap: '8px' }}>
                  {resolvedIncidents.slice(0, 2).map((inc) => (
                    <Link
                      key={inc._id}
                      to="/incidents"
                      className="stacked-endpoint-item"
                      style={{ padding: '10px 12px' }}
                    >
                      <div className="endpoint-meta">
                        <p className="endpoint-name" style={{ fontSize: '13px' }}>
                          {inc.monitorId?.name || 'Service'}
                        </p>
                        <p className="endpoint-url">Resolved · {inc.durationSeconds ?? 0}s</p>
                      </div>
                      <StatusBadge status="up" label="Resolved" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                  No recent downtime incidents recorded.
                </p>
              )}
            </section>
          </div>
        </>
      )}

      <AddMonitorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateMonitor}
      />
    </AppShell>
  );
}
