import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    const score = payload[0]?.value;
    const color = score >= 80 ? 'var(--low)' : score >= 60 ? 'var(--medium)' : score >= 40 ? 'var(--high)' : 'var(--critical)';
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: `1px solid ${color}40`,
        borderRadius: 8,
        padding: '10px 14px',
        boxShadow: `0 4px 16px rgba(0,0,0,0.4)`,
      }}>
        <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4 }}>
          {label ? new Date(label).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
        </div>
        <div style={{ color, fontSize: 18, fontWeight: 800 }}>{score}/100</div>
        {payload[1] && <div style={{ color: 'var(--purple)', fontSize: 12, marginTop: 2 }}>Cost Health: {payload[1].value}</div>}
      </div>
    );
  }
  return null;
};

export default function DriftChart({ data }) {
  if (!data || data.length < 2) return (
    <div className="glass-card panel animate-fade-in" style={{ gridColumn: '1 / -1' }}>
      <div className="panel-header">
        <span className="panel-icon">📈</span>
        <div>
          <div className="panel-title">Security Posture Drift</div>
          <div className="panel-subtitle">Score trend over time</div>
        </div>
      </div>
      <div className="panel-body" style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>📊</div>
          Need at least 2 scans to show trend.<br/>
          <span style={{ fontSize: 12 }}>Run <code style={{ color: 'var(--accent-blue)' }}>python bootstrap.py</code> multiple times to build history.</span>
        </div>
      </div>
    </div>
  );

  const formatted = data.map(d => ({
    ...d,
    ts: new Date(d.timestamp).toISOString(),
    label: new Date(d.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  }));

  const latest = formatted[formatted.length - 1]?.security_score ?? 0;
  const earliest = formatted[0]?.security_score ?? 0;
  const delta = latest - earliest;
  const deltaColor = delta > 0 ? 'var(--low)' : delta < 0 ? 'var(--critical)' : 'var(--text-muted)';

  return (
    <div className="glass-card panel animate-fade-in" style={{ gridColumn: '1 / -1' }}>
      <div className="panel-header">
        <span className="panel-icon">📈</span>
        <div>
          <div className="panel-title">Security Posture Drift</div>
          <div className="panel-subtitle">{data.length} scans over the past period</div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: deltaColor }}>
            {delta > 0 ? '+' : ''}{delta} pts
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>vs first scan</div>
        </div>
      </div>

      <div className="panel-body" style={{ height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={formatted} margin={{ top: 10, right: 8, bottom: 0, left: -10 }}>
            <defs>
              <linearGradient id="secGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#388bfd" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#388bfd" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#bc8cff" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#bc8cff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              axisLine={false} tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
              axisLine={false} tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={70} stroke="rgba(63,185,80,0.2)" strokeDasharray="4 4" />
            <ReferenceLine y={40} stroke="rgba(248,81,73,0.2)" strokeDasharray="4 4" />
            <Area
              type="monotone"
              dataKey="security_score"
              name="Security Score"
              stroke="#388bfd"
              strokeWidth={2.5}
              fill="url(#secGrad)"
              dot={{ r: 3, fill: '#388bfd', strokeWidth: 0 }}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
            <Area
              type="monotone"
              dataKey="cost_health_score"
              name="Cost Health"
              stroke="#bc8cff"
              strokeWidth={2}
              fill="url(#costGrad)"
              dot={false}
              strokeDasharray="5 3"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'flex', gap: 20, padding: '8px 0 0', borderTop: '1px solid var(--border-subtle)', marginTop: 4 }}>
        {[
          { color: '#388bfd', label: '— Security Score' },
          { color: '#bc8cff', label: '-- Cost Health Score' },
          { color: 'rgba(63,185,80,0.5)', label: '-- 70 (Good threshold)' },
          { color: 'rgba(248,81,73,0.5)', label: '-- 40 (Critical threshold)' },
        ].map((l, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)' }}>
            <div style={{ width: 20, height: 2, background: l.color, borderRadius: 99 }} />
            {l.label}
          </div>
        ))}
      </div>
    </div>
  );
}
