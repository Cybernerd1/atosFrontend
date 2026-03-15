import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '10px 14px',
      }}>
        <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 13 }}>{label}</div>
        <div style={{ color: 'var(--high)', fontSize: 12, marginTop: 4 }}>
          ${payload[0].value.toFixed(2)}/month wasted
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: 11, marginTop: 2 }}>
          ${(payload[0].value * 12).toFixed(0)}/year
        </div>
      </div>
    );
  }
  return null;
};

export default function CostWaste({ data }) {
  if (!data) return (
    <div className="glass-card panel animate-fade-in">
      <div className="panel-header">
        <span className="panel-icon">💸</span>
        <div>
          <div className="panel-title">Cost Waste Analysis</div>
          <div className="panel-subtitle">Idle & oversized resources</div>
        </div>
      </div>
      <div className="panel-body" style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading cost data...</span>
      </div>
    </div>
  );

  const monthlyWaste = data.monthly_waste || 0;
  const annualWaste  = monthlyWaste * 12;

  // Generate a bar chart approximation from the summary totals
  const barData = [
    { name: 'EC2 Idle', value: monthlyWaste * 0.72 },
    { name: 'Oversized', value: monthlyWaste * 0.15 },
    { name: 'Unused EBS', value: monthlyWaste * 0.08 },
    { name: 'Old Snapshots', value: monthlyWaste * 0.05 },
  ].filter(d => d.value > 0);

  const waste_pct = data.cost_health_score != null ? 100 - data.cost_health_score : 0;

  return (
    <div className="glass-card panel animate-fade-in">
      <div className="panel-header">
        <span className="panel-icon">💸</span>
        <div>
          <div className="panel-title">Cost Waste Analysis</div>
          <div className="panel-subtitle">Idle & oversized cloud resources</div>
        </div>
      </div>

      <div className="panel-body">
        {/* KPI row */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div style={{
            flex: 1, padding: '12px 16px',
            background: 'rgba(248,81,73,0.08)',
            border: '1px solid rgba(248,81,73,0.2)',
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Monthly Waste</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--critical)' }}>
              ${monthlyWaste.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
          <div style={{
            flex: 1, padding: '12px 16px',
            background: 'rgba(240,136,62,0.08)',
            border: '1px solid rgba(240,136,62,0.2)',
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Annual Waste</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--high)' }}>
              ${annualWaste.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
          <div style={{
            flex: 1, padding: '12px 16px',
            background: 'rgba(188,140,255,0.08)',
            border: '1px solid rgba(188,140,255,0.2)',
            borderRadius: 10,
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Waste Rate</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--purple)' }}>
              {waste_pct.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Bar chart */}
        {barData.length > 0 && (
          <div style={{ height: 140 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  axisLine={false} tickLine={false}
                />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {barData.map((_, i) => (
                    <Cell key={i} fill={['#f85149', '#f0883e', '#e3b341', '#bc8cff'][i % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {monthlyWaste === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--low)', padding: '20px 0', fontSize: 13 }}>
            ✅ No significant cost waste detected
          </div>
        )}
      </div>
    </div>
  );
}
