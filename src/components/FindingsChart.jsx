import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = {
  Critical: '#f85149',
  High:     '#f0883e',
  Medium:   '#e3b341',
  Low:      '#3fb950',
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0];
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '10px 14px',
        boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
      }}>
        <div style={{ color: d.payload.fill, fontWeight: 700, fontSize: 13 }}>{d.name}</div>
        <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 2 }}>
          {d.value} finding{d.value !== 1 ? 's' : ''}
        </div>
      </div>
    );
  }
  return null;
};

const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name, value }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {value}
    </text>
  );
};

export default function FindingsChart({ data }) {
  const [active, setActive] = useState(null);
  const chartData = data?.chart_data || [];

  if (!chartData.length) return (
    <div className="glass-card panel animate-fade-in">
      <div className="panel-header">
        <span className="panel-icon">🎯</span>
        <div>
          <div className="panel-title">Findings by Severity</div>
          <div className="panel-subtitle">Security issue distribution</div>
        </div>
      </div>
      <div className="panel-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220 }}>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>No findings data available</span>
      </div>
    </div>
  );

  const total = chartData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="glass-card panel animate-fade-in">
      <div className="panel-header">
        <span className="panel-icon">🎯</span>
        <div>
          <div className="panel-title">Findings by Severity</div>
          <div className="panel-subtitle">{total} total findings across all resources</div>
        </div>
      </div>

      <div className="panel-body" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        {/* Donut */}
        <div style={{ flex: '0 0 220px', height: 220, position: 'relative' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                labelLine={false}
                label={CustomLabel}
                onMouseEnter={(_, i) => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                {chartData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={COLORS[entry.name] || entry.color}
                    opacity={active === null || active === i ? 1 : 0.45}
                    stroke="none"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Centre label */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            pointerEvents: 'none',
          }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{total}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>findings</div>
          </div>
        </div>

        {/* Legend list */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {chartData.map((d, i) => {
            const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
            const col = COLORS[d.name] || d.color;
            return (
              <div key={i}
                style={{
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: active === i ? 'var(--bg-card-hover)' : 'transparent',
                  border: `1px solid ${active === i ? col + '40' : 'transparent'}`,
                  transition: 'all 0.15s',
                  cursor: 'default',
                }}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: col, boxShadow: `0 0 6px ${col}` }} />
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{d.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong style={{ color: col, fontSize: 14 }}>{d.value}</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ height: 4, borderRadius: 99, background: 'var(--border)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: col, borderRadius: 99, transition: 'width 0.6s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
