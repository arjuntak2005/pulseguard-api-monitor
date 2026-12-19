import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Eye,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import apiClient from '../api/client';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';
import AddMonitorModal from '../components/AddMonitorModal';
import CustomSelect from '../components/CustomSelect';

export default function Monitors() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState(null);
  const [pingingId, setPingingId] = useState(null);

  useEffect(() => {
    const paramQ = searchParams.get('q');
    if (paramQ !== null) {
      setQuery(paramQ);
    }
  }, [searchParams]);

  const fetchMonitors = useCallback(async () => {
    try {
      const res = await apiClient.get('/monitors');
      setMonitors(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMonitors();
  }, [fetchMonitors]);

  const filtered = useMemo(() => {
    const lowered = query.trim().toLowerCase();
    return monitors.filter((m) => {
      const matchesStatus = statusFilter === 'all' || m.currentStatus === statusFilter;
      const matchesQuery =
        !lowered ||
        m.name.toLowerCase().includes(lowered) ||
        m.url.toLowerCase().includes(lowered);
      return matchesStatus && matchesQuery;
    });
  }, [monitors, query, statusFilter]);

  const handleSave = async (payload) => {
    if (editingMonitor) {
      await apiClient.patch(`/monitors/${editingMonitor._id}`, payload);
    } else {
      const res = await apiClient.post('/monitors', payload);
      await apiClient.post(`/monitors/${res.data._id}/ping`);
    }
    setEditingMonitor(null);
    await fetchMonitors();
  };

  const handlePing = async (event, id) => {
    event.stopPropagation();
    setPingingId(id);
    try {
      await apiClient.post(`/monitors/${id}/ping`);
      await fetchMonitors();
    } finally {
      setPingingId(null);
    }
  };

  const handleTogglePause = async (event, monitor) => {
    event.stopPropagation();
    await apiClient.patch(`/monitors/${monitor._id}`, { isActive: !monitor.isActive });
    await fetchMonitors();
  };

  const handleEdit = (event, monitor) => {
    event.stopPropagation();
    setEditingMonitor(monitor);
    setModalOpen(true);
  };

  const handleDelete = async (event, monitor) => {
    event.stopPropagation();
    if (!window.confirm(`Delete "${monitor.name}" and all its checks and incidents?`)) {
      return;
    }
    await apiClient.delete(`/monitors/${monitor._id}`);
    await fetchMonitors();
  };

  return (
    <AppShell hasOpenIncidents={monitors.some((m) => m.currentStatus === 'down')}>
      <div className="sub-header-row">
        <div>
          <h1 className="page-title">Monitors</h1>
          <p className="page-subtitle">Manage tracked endpoints, intervals, and manual health checks.</p>
        </div>

        <button
          type="button"
          className="pill-btn pill-btn-lime"
          onClick={() => {
            setEditingMonitor(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>New Monitor</span>
        </button>
      </div>

      <section className="bento-card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', minWidth: '240px', flex: 1, maxWidth: '380px' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name or URL..."
              className="form-input"
              style={{ width: '100%', paddingLeft: '36px', borderRadius: '9999px', height: '38px' }}
            />
          </div>

          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter monitors by status"
            options={[
              { value: 'all', label: 'Status: All' },
              { value: 'up', label: 'Operational' },
              { value: 'down', label: 'Down' },
              { value: 'paused', label: 'Paused' },
              { value: 'pending', label: 'Pending' },
            ]}
          />
        </div>

        {loading ? (
          <div className="empty-state">Loading monitors...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">No monitors match your search or filter.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>URL</th>
                  <th>Method</th>
                  <th>Interval</th>
                  <th>24h Uptime</th>
                  <th>Avg Latency</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((monitor) => (
                  <tr
                    key={monitor._id}
                    className="clickable-row"
                    onClick={() => navigate(`/monitors/${monitor._id}`)}
                  >
                    <td style={{ fontWeight: 600 }}>{monitor.name}</td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {monitor.url}
                    </td>
                    <td><span className="method-badge">{monitor.method}</span></td>
                    <td>{monitor.intervalSeconds}s</td>
                    <td style={{ fontWeight: 600 }}>
                      {monitor.uptime24h !== null && monitor.uptime24h !== undefined ? `${monitor.uptime24h}%` : '—'}
                    </td>
                    <td>{monitor.avgLatencyMs ? `${monitor.avgLatencyMs}ms` : '—'}</td>
                    <td><StatusBadge status={monitor.currentStatus} /></td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="row-action-btn"
                          title="Ping Now"
                          aria-label={`Ping ${monitor.name}`}
                          onClick={(e) => handlePing(e, monitor._id)}
                          disabled={pingingId === monitor._id}
                        >
                          <RefreshCw size={14} className={pingingId === monitor._id ? 'status-dot-pulse' : ''} />
                        </button>
                        <button
                          type="button"
                          className="row-action-btn"
                          title={monitor.isActive ? 'Pause' : 'Resume'}
                          aria-label={monitor.isActive ? `Pause ${monitor.name}` : `Resume ${monitor.name}`}
                          onClick={(e) => handleTogglePause(e, monitor)}
                        >
                          {monitor.isActive ? <Pause size={14} /> : <Play size={14} />}
                        </button>
                        <button
                          type="button"
                          className="row-action-btn"
                          title="Edit"
                          aria-label={`Edit ${monitor.name}`}
                          onClick={(e) => handleEdit(e, monitor)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="row-action-btn"
                          title="View Details"
                          aria-label={`View ${monitor.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/monitors/${monitor._id}`);
                          }}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className="row-action-btn danger"
                          title="Delete"
                          aria-label={`Delete ${monitor.name}`}
                          onClick={(e) => handleDelete(e, monitor)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AddMonitorModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingMonitor(null);
        }}
        onSubmit={handleSave}
        initialMonitor={editingMonitor}
      />
    </AppShell>
  );
}
