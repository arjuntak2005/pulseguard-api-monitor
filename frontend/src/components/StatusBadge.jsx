export default function StatusBadge({ status = 'pending', label, pulse = false }) {
  const normalized = status === 'up' || status === 'down' || status === 'paused' || status === 'lime'
    ? status
    : 'pending';

  const defaultLabels = {
    up: 'Operational',
    down: 'Down',
    paused: 'Paused',
    pending: 'Pending',
    lime: 'Healthy',
  };

  const text = label || defaultLabels[normalized];

  return (
    <span className={`status-badge ${normalized}`}>
      <span className={`status-dot${pulse ? ' status-dot-pulse' : ''}`} />
      <span>{text}</span>
    </span>
  );
}
