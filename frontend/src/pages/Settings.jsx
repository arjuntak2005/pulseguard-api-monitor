import { useEffect, useState } from 'react';
import { Database, Moon, Shield, Sun } from 'lucide-react';
import apiClient from '../api/client';
import { useTheme } from '../context/ThemeContext';
import AppShell from '../components/AppShell';
import StatusBadge from '../components/StatusBadge';

export default function Settings() {
  const { theme, setTheme } = useTheme();
  const [hasOpenIncidents, setHasOpenIncidents] = useState(false);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/incidents?status=open')
      .then((res) => {
        if (active) {
          setHasOpenIncidents(Array.isArray(res.data) && res.data.length > 0);
        }
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppShell hasOpenIncidents={hasOpenIncidents}>
      <div className="sub-header-row">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Appearance preferences, monitoring defaults, and log retention details.</p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="bento-card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header" style={{ marginBottom: '6px' }}>
            <div>
              <h2 className="card-title">Appearance</h2>
              <p className="card-subtitle">Choose between Light Mode and neutral gray-black Dark Mode. Stored locally.</p>
            </div>
            <StatusBadge status="lime" label={theme === 'light' ? 'Light Active' : 'Dark Active'} />
          </div>

          <div className="theme-preview-grid">
            <button
              type="button"
              className={`theme-preview-card${theme === 'light' ? ' active' : ''}`}
              onClick={() => setTheme('light')}
            >
              <div className="theme-swatch-row">
                <span className="theme-swatch" style={{ backgroundColor: '#ECEEF2' }} />
                <span className="theme-swatch" style={{ backgroundColor: '#FFFFFF' }} />
                <span className="theme-swatch" style={{ backgroundColor: '#2F80ED' }} />
                <span className="theme-swatch" style={{ backgroundColor: '#D4FF3F' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '14px' }}>
                <Sun size={15} />
                <span>Light Mode</span>
              </div>
              <p className="card-subtitle">Soft cool gray canvas with crisp white bento cards.</p>
            </button>

            <button
              type="button"
              className={`theme-preview-card${theme === 'dark' ? ' active' : ''}`}
              onClick={() => setTheme('dark')}
            >
              <div className="theme-swatch-row">
                <span className="theme-swatch" style={{ backgroundColor: '#0C0C0E' }} />
                <span className="theme-swatch" style={{ backgroundColor: '#161618' }} />
                <span className="theme-swatch" style={{ backgroundColor: '#2F80ED' }} />
                <span className="theme-swatch" style={{ backgroundColor: '#D4FF3F' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '14px' }}>
                <Moon size={15} />
                <span>Dark Mode</span>
              </div>
              <p className="card-subtitle">Neutral charcoal/gray-black surfaces with preserved blue charts.</p>
            </button>
          </div>
        </section>

        <section className="bento-card settings-card-balanced">
          <div className="card-header">
            <div>
              <h2 className="card-title">Monitoring Defaults</h2>
              <p className="card-subtitle">Applied to newly created monitors</p>
            </div>
            <Shield size={18} color="var(--text-secondary)" />
          </div>
          <div className="stacked-list" style={{ gap: '10px' }}>
            <div className="health-mini-card settings-kv-row">
              <div className="mini-card-label">Default Interval</div>
              <div className="mini-card-value">60 seconds</div>
            </div>
            <div className="health-mini-card settings-kv-row">
              <div className="mini-card-label">Default Timeout</div>
              <div className="mini-card-value">5000 ms</div>
            </div>
            <div className="health-mini-card settings-kv-row">
              <div className="mini-card-label">Downtime Debounce</div>
              <div className="mini-card-value">2 consecutive failures</div>
            </div>
          </div>
        </section>

        <section className="bento-card settings-card-balanced">
          <div>
            <div className="card-header">
              <div>
                <h2 className="card-title">Data Retention Policy</h2>
                <p className="card-subtitle">Automated MongoDB TTL hygiene</p>
              </div>
              <Database size={18} color="var(--text-secondary)" />
            </div>
            <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Raw ping check documents in the <code>Check</code> collection are automatically expired by MongoDB after
              <strong> 14 days</strong> via a TTL index on <code>checkedAt</code>.
            </p>
          </div>
          <div className="health-mini-card settings-kv-row">
            <div className="mini-card-label">Retention Window</div>
            <div className="mini-card-value">14 Days (TTL Index)</div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
