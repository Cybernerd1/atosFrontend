import { useState, useEffect } from 'react';
import { api } from '../api/client';
import { FindingRow, EmptyState, Spinner } from './shared';

const SEV_ORDER = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

const FILTERS = [
  { label: 'All',      value: 'ALL' },
  { label: '🔴 Critical', value: 'CRITICAL' },
  { label: '🟠 High',     value: 'HIGH' },
  { label: '🟡 Medium',   value: 'MEDIUM' },
  { label: '🟢 Low',      value: 'LOW' },
];

const TYPE_FILTERS = ['ALL', 'EC2', 'S3', 'IAM_USER', 'SECURITY_GROUP', 'RDS'];

export default function FindingsPage() {
  const [findings, setFindings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [sevFilter, setSevFilter]   = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch]     = useState('');
  const [sort, setSort]         = useState('risk_score');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await api.getTopFindings(200);
        setFindings(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = findings
    .filter(f => sevFilter  === 'ALL' || f.severity      === sevFilter)
    .filter(f => typeFilter === 'ALL' || f.resource_type === typeFilter)
    .filter(f => !search || f.title?.toLowerCase().includes(search.toLowerCase())
                          || f.resource_id?.toLowerCase().includes(search.toLowerCase())
                          || f.rule_id?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'risk_score')  return b.risk_score - a.risk_score;
      if (sort === 'severity')    return SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity);
      if (sort === 'resource')    return (a.resource_type || '').localeCompare(b.resource_type || '');
      return 0;
    });

  const counts = SEV_ORDER.reduce((acc, s) => {
    acc[s] = findings.filter(f => f.severity === s).length;
    return acc;
  }, {});

  return (
    <div className="page-content animate-fade-in">
      {/* Page header */}
      <div className="findings-page-header">
        <div>
          <h2 className="page-heading">Security Findings</h2>
          <p className="page-desc">
            {findings.length} issues detected across all resources
          </p>
        </div>
      </div>

      {/* Severity summary row */}
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'Critical', key: 'CRITICAL', color: 'var(--critical)', bg: 'var(--critical-bg)', border: 'rgba(248,81,73,0.25)' },
          { label: 'High',     key: 'HIGH',     color: 'var(--high)',     bg: 'var(--high-bg)',     border: 'rgba(240,136,62,0.25)' },
          { label: 'Medium',   key: 'MEDIUM',   color: 'var(--medium)',   bg: 'var(--medium-bg)',   border: 'rgba(227,179,65,0.25)' },
          { label: 'Low',      key: 'LOW',      color: 'var(--low)',      bg: 'var(--low-bg)',      border: 'rgba(63,185,80,0.25)'  },
        ].map(s => (
          <button
            key={s.key}
            onClick={() => setSevFilter(sevFilter === s.key ? 'ALL' : s.key)}
            style={{
              background: sevFilter === s.key ? s.bg : 'var(--bg-glass)',
              border: `1px solid ${sevFilter === s.key ? s.border : 'var(--border)'}`,
              borderRadius: 12,
              padding: '14px 18px',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ color: 'var(--text-secondary)', fontSize: 12, fontWeight: 500 }}>{s.label}</div>
            <div style={{ color: s.color, fontSize: 28, fontWeight: 800 }}>{counts[s.key] ?? 0}</div>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="findings-toolbar">
        <input
          className="input"
          style={{ maxWidth: 300 }}
          placeholder="Search by title, resource ID, rule..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="filter-group">
          {TYPE_FILTERS.map(t => (
            <button
              key={t}
              className={`filter-btn ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >{t}</button>
          ))}
        </div>

        <select
          className="input"
          style={{ maxWidth: 170, cursor: 'pointer' }}
          value={sort}
          onChange={e => setSort(e.target.value)}
        >
          <option value="risk_score">Sort: Risk Score</option>
          <option value="severity">Sort: Severity</option>
          <option value="resource">Sort: Resource Type</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--text-muted)', padding: 40 }}>
          <Spinner /> Loading findings from Elasticsearch...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon="🎉" title="No findings match" message="Try adjusting your filters." />
      ) : (
        <div className="findings-list">
          <div className="findings-list-header">
            <span>{filtered.length} findings shown</span>
          </div>
          {filtered.map((f, i) => (
            <FindingRow key={f.finding_id || i} finding={f} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
