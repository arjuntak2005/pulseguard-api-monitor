import { useId, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

function CustomAreaTooltip({ active, payload, label, isDark }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0].payload;
  const hasStatus = typeof point.isUp === 'boolean';

  return (
    <div
      style={{
        backgroundColor: isDark ? '#161618' : '#FFFFFF',
        border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(17, 19, 21, 0.08)'}`,
        borderRadius: '14px',
        padding: '10px 12px',
        color: isDark ? '#F4F4F5' : '#111315',
        fontSize: '12px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.16)',
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: '4px', color: isDark ? '#9E9EA7' : '#6B7280' }}>
        {point.label || label}
      </div>
      {hasStatus && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px', fontWeight: 700 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: point.isUp ? (isDark ? '#22C55E' : '#16A34A') : '#EF4444',
            }}
          />
          <span style={{ color: point.isUp ? (isDark ? '#22C55E' : '#16A34A') : '#EF4444' }}>
            {point.isUp ? 'UP' : 'DOWN'}
          </span>
          {point.statusCode ? <span style={{ fontWeight: 500, opacity: 0.8 }}>({point.statusCode})</span> : null}
        </div>
      )}
      <div style={{ fontWeight: 600 }}>Latency: {point.latency} ms</div>
    </div>
  );
}

export default function LatencyChart({
  data = [],
  avgLatencyMs = 0,
  title = 'API Latency & Uptime',
  subtitle = 'Response time distribution',
  toggleOptions = ['Hourly', '24 Hours'],
  onRangeChange,
  deltaText,
  variant = 'bar',
}) {
  const { theme } = useTheme();
  const [activeRange, setActiveRange] = useState(toggleOptions[0]);
  const gradientId = useId().replace(/:/g, '');

  const isDark = theme === 'dark';
  const strokeColor = isDark ? '#4F94FF' : '#2F80ED';
  const upColor = isDark ? '#22C55E' : '#16A34A';
  const downColor = '#EF4444';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(17, 19, 21, 0.06)';
  const axisColor = isDark ? '#9E9EA7' : '#6B7280';
  const tooltipBg = isDark ? '#161618' : '#FFFFFF';
  const tooltipBorder = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(17, 19, 21, 0.08)';
  const tooltipText = isDark ? '#F4F4F5' : '#111315';

  const handleToggle = (option) => {
    setActiveRange(option);
    if (onRangeChange) {
      onRangeChange(option);
    }
  };

  const renderStatusDot = (props) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined) return null;
    const isDown = payload?.isUp === false;
    const fill = isDown ? downColor : upColor;
    return (
      <circle
        key={`dot-${cx}-${cy}`}
        cx={cx}
        cy={cy}
        r={4}
        fill={fill}
        stroke={isDark ? '#161618' : '#FFFFFF'}
        strokeWidth={1.5}
      />
    );
  };

  const renderActiveStatusDot = (props) => {
    const { cx, cy, payload } = props;
    if (cx === undefined || cy === undefined) return null;
    const isDown = payload?.isUp === false;
    const fill = isDown ? downColor : upColor;
    return (
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill={fill}
        stroke={isDark ? '#161618' : '#FFFFFF'}
        strokeWidth={2}
      />
    );
  };

  return (
    <section className="bento-card bento-card-hover" style={{ display: 'flex', flexDirection: 'column', minHeight: 320 }}>
      <div className="card-header">
        <div>
          <h2 className="card-title">{title}</h2>
          <p className="card-subtitle">{subtitle}</p>
        </div>

        <div className="pill-toggle-group" role="tablist" aria-label="Chart timeframe">
          {toggleOptions.map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={activeRange === option}
              className={`pill-toggle-btn${activeRange === option ? ' active' : ''}`}
              onClick={() => handleToggle(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '12px' }}>
        <p className="hero-metric">{avgLatencyMs}ms</p>
        <span className="metric-delta">
          {deltaText || (data.length > 0 ? `${data.length} data points tracked` : 'Waiting for ping checks')}
        </span>
      </div>

      <div style={{ width: '100%', height: 220, minHeight: 220 }}>
        {data.length === 0 ? (
          <div className="empty-state" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            Ping a monitor to populate the latency chart.
          </div>
        ) : variant === 'bar' ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 6, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? '#4F94FF' : '#2F80ED'} />
                  <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit="ms"
                domain={[0, (dataMax) => Math.max(50, Math.ceil(dataMax * 1.15))]}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(17,19,21,0.04)' }}
                contentStyle={{
                  backgroundColor: tooltipBg,
                  border: `1px solid ${tooltipBorder}`,
                  borderRadius: '14px',
                  color: tooltipText,
                  fontSize: '12px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.14)',
                }}
                formatter={(value) => [`${value} ms`, 'Latency']}
              />
              <Bar
                dataKey="latency"
                fill={`url(#${gradientId})`}
                radius={[10, 10, 4, 4]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={strokeColor} stopOpacity={isDark ? 0.35 : 0.28} />
                  <stop offset="100%" stopColor={strokeColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              {data.map((point, index) => {
                if (point.isUp !== false) return null;
                return (
                  <ReferenceArea
                    key={`down-band-${index}`}
                    x1={point.key}
                    x2={point.key}
                    fill={downColor}
                    fillOpacity={isDark ? 0.18 : 0.12}
                    stroke="none"
                  />
                );
              })}
              <XAxis
                dataKey={data.some((d) => d.key) ? 'key' : 'label'}
                tickFormatter={(val) => {
                  const found = data.find((d) => (d.key || d.label) === val);
                  return found ? found.label : val;
                }}
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit="ms"
                domain={[0, (dataMax) => Math.max(50, Math.ceil(dataMax * 1.15))]}
              />
              <Tooltip
                cursor={{ stroke: strokeColor, strokeWidth: 1, strokeDasharray: '4 4' }}
                content={<CustomAreaTooltip isDark={isDark} />}
              />
              <Area
                type="monotone"
                dataKey="latency"
                stroke={strokeColor}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={renderStatusDot}
                activeDot={renderActiveStatusDot}
                isAnimationActive
                animationDuration={350}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
