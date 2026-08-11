import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
} from 'recharts';

export const TrendChart = ({ data }) => (
  <ResponsiveContainer width="100%" height={260}>
    <AreaChart data={data}>
      <defs>
        <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
        </linearGradient>
        <linearGradient id="absentGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF4444" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
      <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
      <Tooltip
        contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
      />
      <Area type="monotone" dataKey="present" stroke="#22D3EE" fill="url(#presentGrad)" strokeWidth={2} name="Present" />
      <Area type="monotone" dataKey="absent" stroke="#EF4444" fill="url(#absentGrad)" strokeWidth={2} name="Absent" />
    </AreaChart>
  </ResponsiveContainer>
);

const STATUS_COLORS = { present: '#22C55E', late: '#F59E0B', absent: '#EF4444', leave: '#3B82F6' };

export const StatusPie = ({ summary }) => {
  const data = Object.entries(summary || {})
    .filter(([key]) => key !== 'totalRecords')
    .map(([key, value]) => ({ name: key, value }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />
          ))}
        </Pie>
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export const DepartmentBar = ({ data }) => (
  <ResponsiveContainer width="100%" height={240}>
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} />
      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
      <Tooltip contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
      <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>
);
