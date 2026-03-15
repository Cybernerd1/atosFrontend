import { useState, useEffect, useRef } from 'react';

/* =================== SCORE CARD =================== */
export function ScoreCard({ title, subtitle, score, tier, icon, delta }) {
  const [displayed, setDisplayed] = useState(0);

  const tierColors = {
    GOOD:     { fg: 'var(--low)',      bg: 'rgba(63,185,80,0.1)',    border: 'rgba(63,185,80,0.25)',   glow: 'rgba(63,185,80,0.15)'  },
    FAIR:     { fg: 'var(--medium)',   bg: 'rgba(227,179,65,0.1)',   border: 'rgba(227,179,65,0.25)',  glow: 'rgba(227,179,65,0.1)' },
    POOR:     { fg: 'var(--high)',     bg: 'rgba(240,136,62,0.1)',   border: 'rgba(240,136,62,0.25)',  glow: 'rgba(240,136,62,0.1)' },
    CRITICAL: { fg: 'var(--critical)', bg: 'var(--critical-bg)',     border: 'rgba(248,81,73,0.3)',    glow: 'var(--critical-glow)' },
    COST:     { fg: 'var(--purple)',   bg: 'var(--purple-bg)',       border: 'rgba(188,140,255,0.25)', glow: 'rgba(188,140,255,0.1)'},
    DEFAULT:  { fg: 'var(--accent-blue)', bg: 'rgba(56,139,253,0.1)', border: 'rgba(56,139,253,0.2)', glow: 'var(--accent-blue-glow)' },
  };

  const c = tierColors[tier] || tierColors.DEFAULT;

  // Animate count-up
  useEffect(() => {
    if (score == null) return;
    let start = 0;
    const end = Math.min(score, 100);
    const duration = 900;
    const step = Math.ceil(end / (duration / 16));
    const timer = setInterval(() => {
      start = Math.min(start + step, end);
      setDisplayed(start);
      if (start >= end) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const filled = circumference - (circumference * displayed) / 100;

  return (
    <div className="glass-card score-card animate-fade-in" style={{ '--card-glow': c.glow, borderColor: c.border }}>
      <div className="score-card-header">
        <div className="score-card-icon" style={{ background: c.bg, color: c.fg }}>{icon}</div>
        <div>
          <div className="score-card-title">{title}</div>
          <div className="score-card-subtitle">{subtitle}</div>
        </div>
      </div>

      <div className="score-card-body">
        <svg width="140" height="140" viewBox="0 0 140 140">
          <defs>
            <filter id={`glow-${tier}`}>
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {/* Background ring */}
          <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--border)" strokeWidth="8" />
          {/* Progress ring */}
          <circle
            cx="70" cy="70" r={radius}
            fill="none"
            stroke={c.fg}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={filled}
            transform="rotate(-90 70 70)"
            style={{ transition: 'stroke-dashoffset 0.05s linear', filter: `url(#glow-${tier})` }}
          />
          {/* Score text */}
          <text x="70" y="64" textAnchor="middle" fill={c.fg} fontSize="28" fontWeight="800" fontFamily="Inter">
            {displayed}
          </text>
          <text x="70" y="82" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="Inter">
            out of 100
          </text>
        </svg>

        <div className="score-card-meta">
          <span className="badge" style={{ background: c.bg, color: c.fg, border: `1px solid ${c.border}` }}>
            {tier || 'N/A'}
          </span>
          {delta != null && (
            <span className="score-delta" style={{ color: delta >= 0 ? 'var(--low)' : 'var(--critical)' }}>
              {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)} pts
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* =================== STAT CARD =================== */
export function StatCard({ label, value, sub, color, icon, prefix = '', suffix = '' }) {
  return (
    <div className="glass-card stat-card animate-fade-in">
      <div className="stat-card-icon" style={{ color: color || 'var(--accent-blue)' }}>{icon}</div>
      <div className="stat-card-value" style={{ color: color || 'var(--text-primary)' }}>
        {prefix}{typeof value === 'number' ? value.toLocaleString() : (value ?? '—')}{suffix}
      </div>
      <div className="stat-card-label">{label}</div>
      {sub && <div className="stat-card-sub">{sub}</div>}
    </div>
  );
}

/* =================== FINDING ROW =================== */
export function FindingRow({ finding, index }) {
  const [expanded, setExpanded] = useState(false);

  const sevClass = {
    CRITICAL: 'badge-critical',
    HIGH:     'badge-high',
    MEDIUM:   'badge-medium',
    LOW:      'badge-low',
  }[finding.severity] || 'badge-low';

  const sevDot = {
    CRITICAL: 'var(--critical)',
    HIGH:     'var(--high)',
    MEDIUM:   'var(--medium)',
    LOW:      'var(--low)',
  }[finding.severity] || 'var(--low)';

  return (
    <div
      className="finding-row animate-fade-in"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="finding-row-main" onClick={() => setExpanded(e => !e)}>
        <div className="finding-sev-dot" style={{ background: sevDot, boxShadow: `0 0 6px ${sevDot}` }} />
        <div className="finding-row-content">
          <div className="finding-row-title">{finding.title}</div>
          <div className="finding-row-meta">
            <span className="mono tag">{finding.resource_id}</span>
            <span className="tag">{finding.resource_type}</span>
            {finding.rule_id && <span className="tag">{finding.rule_id}</span>}
          </div>
        </div>
        <div className="finding-row-right">
          <span className={`badge ${sevClass}`}>{finding.severity}</span>
          <div className="risk-score-chip">
            <div className="risk-score-bar" style={{ width: `${finding.risk_score}%`, background: sevDot }} />
            <span>{finding.risk_score}</span>
          </div>
          <span className="finding-expand-icon">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="finding-row-details animate-fade-in">
          <div className="finding-detail-grid">
            <div>
              <div className="finding-detail-label">Description</div>
              <div className="finding-detail-text">{finding.description}</div>
            </div>
            <div>
              <div className="finding-detail-label">Business Impact</div>
              <div className="finding-detail-text impact">{finding.business_impact}</div>
            </div>
            <div className="finding-detail-full">
              <div className="finding-detail-label">Remediation Steps</div>
              <div className="finding-detail-remediation">{finding.remediation}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =================== SEVERITY PILL ROW =================== */
export function SeverityBar({ critical, high, medium, low }) {
  const total = critical + high + medium + low || 1;
  const segs = [
    { label: 'Critical', count: critical, color: 'var(--critical)' },
    { label: 'High',     count: high,     color: 'var(--high)' },
    { label: 'Medium',   count: medium,   color: 'var(--medium)' },
    { label: 'Low',      count: low,      color: 'var(--low)' },
  ];

  return (
    <div className="severity-bar-wrap">
      <div className="severity-bar-track">
        {segs.map((s, i) => (
          <div
            key={i}
            className="severity-bar-seg"
            style={{ width: `${(s.count / total) * 100}%`, background: s.color }}
            title={`${s.label}: ${s.count}`}
          />
        ))}
      </div>
      <div className="severity-legend">
        {segs.map((s, i) => (
          <div key={i} className="severity-legend-item">
            <span className="severity-legend-dot" style={{ background: s.color }} />
            <span>{s.label}</span>
            <strong>{s.count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =================== LOADING SPINNER =================== */
export function Spinner({ size = 24, color = 'var(--accent-blue)' }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      style={{ animation: 'spin 0.75s linear infinite' }}
    >
      <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
      <path d="M12 2 A10 10 0 0 1 22 12" />
    </svg>
  );
}

/* =================== EMPTY STATE =================== */
export function EmptyState({ icon, title, message }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon || '🔍'}</div>
      <div className="empty-state-title">{title || 'No data'}</div>
      {message && <div className="empty-state-msg">{message}</div>}
    </div>
  );
}
