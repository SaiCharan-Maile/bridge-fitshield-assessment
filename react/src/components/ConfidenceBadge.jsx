import './ConfidenceBadge.css';

function ConfidenceBadge({ score }) {
  const getLevel = () => {
    if (score >= 0.85) return { label: 'High', className: 'badge-green' };
    if (score >= 0.6) return { label: 'Medium', className: 'badge-amber' };
    return { label: 'Low', className: 'badge-red' };
  };

  const { label, className } = getLevel();

  return (
    <span className={`confidence-badge ${className}`}>
      {label} {(score * 100).toFixed(0)}%
    </span>
  );
}

export default ConfidenceBadge;
