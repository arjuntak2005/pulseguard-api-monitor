import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';

const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString();
};

const FILTERS = ['all', 'open', 'resolved'];

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadIncidents = useCallback(async (selectedFilter) => {
    setLoading(true);
    try {
      const url = selectedFilter === 'all' ? '/incidents' : `/incidents?status=${selectedFilter}`;
      const res = await apiClient.get(url);
      setIncidents(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIncidents(filter);
  }, [filter, loadIncidents]);

  const hasOpen = incidents.some((i) => i.status === 'open');
  const visibleIncidents = showAll ? incidents : incidents.slice(0, 10);

  return (
    <AppShell hasOpenIncidents={hasOpen}>
      <div className="sub-header-row">
        <div>
          <h1 className="page-title">Incidents</h1>
          <p className="page-subtitle">Downtime events detected across all monitored services.</p>
        </div>

        <div className="pill-toggle-group" role="tablist" aria-label="Incident filter">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={filter === item}
              className={`pill-toggle-btn${filter === item ? ' active' : ''}`}
              onClick={() => setFilter(item)}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <section className="bento-card">
        {loading ? (
          <div className="empty-state">Loading incidents...</div>
        ) : incidents.length === 0 ? (
          <div className="empty-state">No incidents found for the selected filter.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Started</th>
                  <th>Resolved</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {visibleIncidents.map((incident) => (
                  <tr key={incident._id}>
                    <td style={{ fontWeight: 600 }}>
                      {incident.monitorId?._id ? (
                        <Link to={`/monitors/${incident.monitorId._id}`} style={{ textDecoration: 'underline' }}>
                          {incident.monitorId.name}
                        </Link>
                      ) : (
                        'Deleted Service'
                      )}
                    </td>
                    <td>
                      <StatusBadge
                        status={incident.status === 'open' ? 'down' : 'up'}
                        label={incident.status === 'open' ? 'Open' : 'Resolved'}
                      />
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{incident.reason}</td>
                    <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {formatDateTime(incident.startedAt)}
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {incident.resolvedAt ? formatDateTime(incident.resolvedAt) : 'Ongoing'}
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {incident.durationSeconds !== null ? `${incident.durationSeconds}s` : 'Active'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {incidents.length > 10 && (
              <div className="show-more-row">
                <button
                  type="button"
                  className="pill-btn pill-btn-subtle"
                  onClick={() => setShowAll((prev) => !prev)}
                >
                  {showAll ? 'Show less' : `Show all (${incidents.length})`}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </AppShell>
  );
}
