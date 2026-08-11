import { useEffect, useState } from 'react';
import { Users, UserCheck, UserX, TrendingUp, Clock3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchAttendanceStats, fetchAttendance } from '../services/api';
import DashboardCard from '../components/DashboardCard';
import { TrendChart } from '../components/AttendanceCharts';
import AttendanceTable from '../components/AttendanceTable';
import Loader from '../components/Loader';

const AdminOverview = () => {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [statsData, records] = await Promise.all([fetchAttendanceStats(), fetchAttendance({})]);
        setStats(statsData);
        setRecent(records.slice(0, 6));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">
          Today's attendance snapshot, at a glance.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <DashboardCard icon={Users} label="Total users" value={stats?.totalUsers ?? '–'} accent="cyan" />
        <DashboardCard icon={UserCheck} label="Present today" value={stats?.presentToday ?? '–'} accent="green" />
        <DashboardCard icon={Clock3} label="Late today" value={stats?.lateToday ?? '–'} accent="amber" />
        <DashboardCard icon={UserX} label="Absent today" value={stats?.absentToday ?? '–'} accent="red" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-2xl p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">Last 7 days</h3>
            <TrendingUp size={16} className="text-scan-blue dark:text-scan-cyan" />
          </div>
          <TrendChart data={stats?.trend || []} />
        </div>

        <div className="glass rounded-2xl p-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium">Today's attendance rate</span>
          </div>
          <p className="font-display text-4xl font-semibold text-scan-blue dark:text-scan-cyan">
            {stats?.attendancePercentage ?? 0}%
          </p>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-graphite-900/5 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-scan-gradient transition-all duration-700"
              style={{ width: `${stats?.attendancePercentage ?? 0}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-graphite-900/50 dark:text-mist-50/50">
            Based on {stats?.totalStudents ?? 0} active students/employees.
          </p>
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold">Recent activity</h3>
        <AttendanceTable records={recent} />
      </div>
    </div>
  );
};

const SelfOverview = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchAttendance({});
        setRecords(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <Loader />;

  const present = records.filter((r) => r.status === 'present' || r.status === 'late').length;
  const rate = records.length ? Math.round((present / records.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Welcome, {user?.name?.split(' ')[0]}</h1>
        <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">Here's your attendance so far.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <DashboardCard icon={UserCheck} label="Days present" value={present} accent="green" />
        <DashboardCard icon={Users} label="Total records" value={records.length} accent="cyan" />
        <DashboardCard icon={TrendingUp} label="Attendance rate" value={rate} suffix="%" accent="amber" />
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold">Your recent records</h3>
        <AttendanceTable records={records.slice(0, 10)} showUser={false} />
      </div>
    </div>
  );
};

const Overview = () => {
  const { user } = useAuth();
  if (user?.role === 'admin' || user?.role === 'teacher') return <AdminOverview />;
  return <SelfOverview />;
};

export default Overview;
