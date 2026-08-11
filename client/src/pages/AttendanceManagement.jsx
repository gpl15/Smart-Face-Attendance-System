import { useEffect, useState } from 'react';
import { Filter, UserPlus2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchAttendance, fetchUsers, markAttendanceManual } from '../services/api';
import AttendanceTable from '../components/AttendanceTable';
import Loader from '../components/Loader';

const AttendanceManagement = () => {
  const { user } = useAuth();
  const canManage = user?.role === 'admin' || user?.role === 'teacher';

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', department: '', from: '', to: '' });
  const [showFilters, setShowFilters] = useState(false);

  const [manualOpen, setManualOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [manualForm, setManualForm] = useState({ userId: '', date: '', status: 'present', notes: '' });
  const [manualSaving, setManualSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAttendance(filters);
      setRecords(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    if (canManage) fetchUsers({}).then(setUsers);
  }, [canManage]);

  const updateFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setManualSaving(true);
    try {
      await markAttendanceManual(manualForm);
      setManualOpen(false);
      setManualForm({ userId: '', date: '', status: 'present', notes: '' });
      load();
    } finally {
      setManualSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">
            {canManage ? 'Attendance Records' : 'My Attendance'}
          </h1>
          <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">
            {canManage ? 'Search, filter, and manually correct records.' : 'Your attendance history.'}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters((s) => !s)} className="btn-secondary">
            <Filter size={15} /> Filters
          </button>
          {canManage && (
            <button onClick={() => setManualOpen(true)} className="btn-primary">
              <UserPlus2 size={15} /> Mark manually
            </button>
          )}
        </div>
      </div>

      {showFilters && (
        <div className="glass grid grid-cols-2 gap-3 rounded-2xl p-4 sm:grid-cols-4">
          <select value={filters.status} onChange={(e) => updateFilter('status', e.target.value)} className="input-field">
            <option value="">All statuses</option>
            <option value="present">Present</option>
            <option value="late">Late</option>
            <option value="absent">Absent</option>
            <option value="leave">Leave</option>
          </select>
          <input
            value={filters.department}
            onChange={(e) => updateFilter('department', e.target.value)}
            placeholder="Department"
            className="input-field"
          />
          <input type="date" value={filters.from} onChange={(e) => updateFilter('from', e.target.value)} className="input-field" />
          <input type="date" value={filters.to} onChange={(e) => updateFilter('to', e.target.value)} className="input-field" />
        </div>
      )}

      {loading ? <Loader /> : <AttendanceTable records={records} showUser={canManage} />}

      {manualOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl glass p-6 animate-popIn">
            <h3 className="mb-4 font-display text-lg font-semibold">Mark attendance manually</h3>
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">User</label>
                <select
                  required
                  value={manualForm.userId}
                  onChange={(e) => setManualForm((f) => ({ ...f, userId: e.target.value }))}
                  className="input-field"
                >
                  <option value="">Select a user</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} {u.rollNumber && `(${u.rollNumber})`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Date</label>
                  <input
                    type="date"
                    value={manualForm.date}
                    onChange={(e) => setManualForm((f) => ({ ...f, date: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Status</label>
                  <select
                    value={manualForm.status}
                    onChange={(e) => setManualForm((f) => ({ ...f, status: e.target.value }))}
                    className="input-field"
                  >
                    <option value="present">Present</option>
                    <option value="late">Late</option>
                    <option value="absent">Absent</option>
                    <option value="leave">Leave</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Notes</label>
                <input
                  value={manualForm.notes}
                  onChange={(e) => setManualForm((f) => ({ ...f, notes: e.target.value }))}
                  className="input-field"
                  placeholder="Optional"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setManualOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={manualSaving} className="btn-primary disabled:opacity-60">
                  {manualSaving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceManagement;
