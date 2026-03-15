import { useState, useEffect } from 'react';
import './index.css';
import './App.css';
import './components/components.css';

import { api } from './api/client';
import { ScoreCard, StatCard, Spinner, SeverityBar } from './components/shared';
import FindingsChart from './components/FindingsChart';
import CostWaste     from './components/CostWaste';
import DriftChart    from './components/DriftChart';
import CopilotChat   from './components/CopilotChat';
import FindingsPage  from './components/FindingsPage';

/* ── Clock ── */
function Clock() {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="topbar-time">
      {t.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
      {' · '}
      {t.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
}

/* ── Sidebar ── */
const NAV_ITEMS = [
  { id: 'dashboard', icon: '⊞',  label: 'Dashboard' },
  { id: 'findings',  icon: '🛡',  label: 'Findings',  badge: true },
  { id: 'copilot',   icon: '🤖', label: 'AI Copilot' },
];

function Sidebar({ active, onNav, criticalCount }) {
  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🛡️</div>
        <div className="sidebar-logo-text">
          <h2>CloudGuard</h2>
          <span>Security Copilot</span>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`nav-item ${active === item.id ? 'active' : ''}`}
            onClick={() => onNav(item.id)}
          >
            <span className="nav-item-icon">{item.icon}</span>
            {item.label}
            {item.badge && criticalCount > 0 && (
              <span className="nav-badge">{criticalCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <div className="status-dot" />
          <div className="status-text">
            <strong>ES Connected</strong>
            Live data feed
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ── Dashboard Page ── */
function DashboardPage({ score, findings, trend }) {
  if (!score || !findings) return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
        <Spinner size={36} />
        <div style={{ marginTop: 16, fontSize: 14 }}>Loading dashboard data...</div>
        <div style={{ fontSize: 12, marginTop: 6 }}>Make sure the FastAPI backend is running on :8000</div>
      </div>
    </div>
  );

  const tierMap = {
    GOOD: 'GOOD', FAIR: 'FAIR', POOR: 'POOR', CRITICAL: 'CRITICAL',
  };

  const secScore = score.security_score ?? 0;
  const secTier  = secScore >= 80 ? 'GOOD' : secScore >= 60 ? 'FAIR' : secScore >= 40 ? 'POOR' : 'CRITICAL';

  const costScore = score.cost_health_score ?? 0;

  return (
    <div className="page-content">
      {/* ── Score cards row ── */}
      <div className="grid-3">
        <ScoreCard
          title="Are we secure?"
          subtitle="Security Posture Score"
          score={secScore}
          tier={secTier}
          icon="🛡️"
        />
        <ScoreCard
          title="Are we efficient?"
          subtitle="Cost Health Score"
          score={costScore}
          tier="COST"
          icon="💰"
        />
        <div className="glass-card animate-fade-in" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 18 }}>📊</span>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Findings Summary</div>
          </div>
          <SeverityBar
            critical={findings.critical ?? 0}
            high={findings.high ?? 0}
            medium={findings.medium ?? 0}
            low={findings.low ?? 0}
          />
          <div style={{ marginTop: 4, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Last scan</span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {score.last_scan && score.last_scan !== 'No scans yet — run bootstrap.py first'
                  ? new Date(score.last_scan).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
                  : score.last_scan || 'Never'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stat row ── */}
      <div className="grid-3" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <StatCard label="Critical Issues" value={score.critical_count}  icon="🔴" color="var(--critical)" />
        <StatCard label="High Issues"     value={score.high_count}      icon="🟠" color="var(--high)" />
        <StatCard label="Monthly Waste"   value={score.monthly_waste}   icon="💸" color="var(--high)" prefix="$" suffix="" />
        <StatCard label="Annual Savings Potential" value={Math.round((score.monthly_waste ?? 0) * 12)} icon="📈" color="var(--purple)" prefix="$" />
      </div>

      {/* ── Charts row ── */}
      <div className="grid-2">
        <FindingsChart data={findings} />
        <CostWaste     data={score} />
      </div>

      {/* ── Trend chart ── */}
      <DriftChart data={trend} />
    </div>
  );
}

/* ── App root ── */
export default function App() {
  const [page, setPage] = useState('dashboard');
  const [score, setScore]     = useState(null);
  const [findings, setFindings] = useState(null);
  const [trend, setTrend]     = useState([]);
  const [error, setError]     = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const [s, f, t] = await Promise.all([
          api.getScore(),
          api.getFindingsSummary(),
          api.getTrend(30),
        ]);
        setScore(s);
        setFindings(f);
        setTrend(Array.isArray(t) ? t : []);
      } catch (e) {
        setError(e.message);
      }
    }
    load();
  }, []);

  const criticalCount = score?.critical_count ?? 0;

  const PAGE_META = {
    dashboard: { title: 'Dashboard',    subtitle: 'Real-time cloud security posture overview' },
    findings:  { title: 'Findings',     subtitle: 'Browse and investigate all detected issues' },
    copilot:   { title: 'AI Copilot',   subtitle: 'Ask CloudGuard anything about your environment' },
  };
  const meta = PAGE_META[page];

  return (
    <div className="app-layout">
      <Sidebar active={page} onNav={setPage} criticalCount={criticalCount} />

      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div>
            <div className="topbar-title">{meta.title}</div>
            <div className="topbar-subtitle">{meta.subtitle}</div>
          </div>
          <div className="topbar-actions">
            {error && (
              <span style={{ fontSize: 12, color: 'var(--critical)', background: 'var(--critical-bg)', padding: '4px 10px', borderRadius: 99, border: '1px solid rgba(248,81,73,0.25)' }}>
                ⚠️ Backend offline
              </span>
            )}
            <Clock />
          </div>
        </header>

        {/* Pages */}
        {page === 'dashboard' && (
          <DashboardPage score={score} findings={findings} trend={trend} />
        )}
        {page === 'findings' && <FindingsPage />}
        {page === 'copilot' && (
          <div className="page-content">
            <CopilotChat />
          </div>
        )}
      </div>
    </div>
  );
}
