import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import CustomSelect from './CustomSelect';

const DEFAULT_FORM = {
  name: '',
  url: '',
  method: 'GET',
  intervalSeconds: 60,
  expectedStatus: 200,
  timeoutMs: 5000,
};

export default function AddMonitorModal({
  isOpen,
  onClose,
  onSubmit,
  initialMonitor = null,
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      if (initialMonitor) {
        setForm({
          name: initialMonitor.name || '',
          url: initialMonitor.url || '',
          method: initialMonitor.method || 'GET',
          intervalSeconds: initialMonitor.intervalSeconds || 60,
          expectedStatus: initialMonitor.expectedStatus || 200,
          timeoutMs: initialMonitor.timeoutMs || 5000,
        });
      } else {
        setForm(DEFAULT_FORM);
      }
    }
  }, [isOpen, initialMonitor]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        url: form.url.trim(),
        method: form.method,
        intervalSeconds: Number(form.intervalSeconds),
        expectedStatus: Number(form.expectedStatus),
        timeoutMs: Number(form.timeoutMs),
      });
      onClose();
    } catch (err) {
      const apiError = err.response?.data;
      if (apiError?.details?.length) {
        setError(apiError.details.join(' '));
      } else {
        setError(apiError?.error || 'Could not save monitor.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="monitor-modal-title">
      <div className="modal-card">
        <div className="card-header" style={{ alignItems: 'center' }}>
          <div>
            <h2 id="monitor-modal-title" className="card-title" style={{ fontSize: '18px' }}>
              {initialMonitor ? 'Edit Monitor' : 'Add New Monitor'}
            </h2>
            <p className="card-subtitle">Configure an HTTP/HTTPS endpoint to track uptime and latency.</p>
          </div>
          <button type="button" className="icon-circle-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field full">
            <label htmlFor="monitor-name" className="form-label">Monitor Name</label>
            <input
              id="monitor-name"
              name="name"
              type="text"
              className="form-input"
              placeholder="e.g. Payments API"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field full">
            <label htmlFor="monitor-url" className="form-label">Endpoint URL</label>
            <input
              id="monitor-url"
              name="url"
              type="text"
              className="form-input"
              placeholder="https://api.example.com/health"
              value={form.url}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="monitor-method" className="form-label">HTTP Method</label>
            <CustomSelect
              id="monitor-method"
              variant="input"
              ariaLabel="HTTP Method"
              value={form.method}
              onChange={(val) => setForm((prev) => ({ ...prev, method: val }))}
              options={[
                { value: 'GET', label: 'GET' },
                { value: 'HEAD', label: 'HEAD' },
              ]}
            />
          </div>

          <div className="form-field">
            <label htmlFor="monitor-interval" className="form-label">Check Interval</label>
            <CustomSelect
              id="monitor-interval"
              variant="input"
              ariaLabel="Check Interval"
              value={form.intervalSeconds}
              onChange={(val) => setForm((prev) => ({ ...prev, intervalSeconds: Number(val) }))}
              options={[
                { value: 30, label: 'Every 30 seconds' },
                { value: 60, label: 'Every 60 seconds' },
                { value: 300, label: 'Every 5 minutes' },
              ]}
            />
          </div>

          <div className="form-field">
            <label htmlFor="monitor-status" className="form-label">Expected Status Code</label>
            <input
              id="monitor-status"
              name="expectedStatus"
              type="number"
              className="form-input"
              min="100"
              max="599"
              value={form.expectedStatus}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="monitor-timeout" className="form-label">Timeout (ms)</label>
            <input
              id="monitor-timeout"
              name="timeoutMs"
              type="number"
              className="form-input"
              min="500"
              max="30000"
              step="500"
              value={form.timeoutMs}
              onChange={handleChange}
              required
            />
          </div>

          {error && (
            <div className="form-field full">
              <p className="form-error">{error}</p>
            </div>
          )}

          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <button type="button" className="pill-btn pill-btn-subtle" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="pill-btn pill-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : initialMonitor ? 'Save Changes' : 'Create Monitor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
