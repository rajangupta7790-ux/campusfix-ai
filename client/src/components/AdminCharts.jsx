import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const GREEN = '#167a49';
const GOLD = '#c99a1a';
const GRID = '#e3e7ec';
const AXIS = '#646d7c';

function ChartBox({ title, children }) {
  return (
    <section className="rounded-xl border border-silver-200 border-t-4 border-t-gold-400 bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-silver-900">{title}</h2>
      <div className="h-64 w-full">{children}</div>
    </section>
  );
}

const tooltipStyle = { borderRadius: 8, border: '1px solid #e3e7ec', fontSize: 12 };

// byCategory looks like { Plumbing: 3, Electrical: 5, ... }
export function CategoryChart({ byCategory }) {
  const data = Object.entries(byCategory).map(([name, count]) => ({ name, count }));
  return (
    <ChartBox title="Complaints by category">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: AXIS }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: AXIS }} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#ecf8f1' }} />
          <Bar dataKey="count" name="Complaints" fill={GREEN} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartBox>
  );
}

// daily looks like [{ date: '2026-11-13', count: 2 }, ...] for the last 14 days
export function TrendChart({ daily }) {
  return (
    <ChartBox title="New complaints, last 14 days">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={daily} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 12, fill: AXIS }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: AXIS }} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line
            type="monotone"
            dataKey="count"
            name="New complaints"
            stroke={GOLD}
            strokeWidth={3}
            dot={{ r: 3, fill: GOLD }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartBox>
  );
}