import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import AppShell from './components/AppShell';
import StatusBadge from './components/StatusBadge';

function ShellPlaceholder({ title, description, isPublic = false }) {
  return (
    <AppShell isPublic={isPublic}>
      <section className="bento-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: '0 0 6px', fontSize: '24px', fontWeight: 700 }}>{title}</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>{description}</p>
          </div>
          <StatusBadge status="up" label="Shell Ready" pulse />
        </div>
      </section>
    </AppShell>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <ShellPlaceholder
                title="Dashboard"
                description="Bento dashboard widgets and latency chart will be added in Stage 5."
              />
            }
          />
          <Route
            path="/monitors"
            element={
              <ShellPlaceholder
                title="Monitors"
                description="Searchable monitor table and actions will be added in Stage 5."
              />
            }
          />
          <Route
            path="/monitors/:id"
            element={
              <ShellPlaceholder
                title="Monitor Details"
                description="Check history, latency chart, and incident log will be added in Stage 5."
              />
            }
          />
          <Route
            path="/incidents"
            element={
              <ShellPlaceholder
                title="Incidents"
                description="Open and resolved downtime incidents will be added in Stage 5."
              />
            }
          />
          <Route
            path="/status"
            element={
              <ShellPlaceholder
                title="Public Status Page"
                description="Public service status view (left rail hidden) will be added in Stage 5."
                isPublic
              />
            }
          />
          <Route
            path="/settings"
            element={
              <ShellPlaceholder
                title="Settings"
                description="Theme preview switcher and monitoring defaults will be added in Stage 5."
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
