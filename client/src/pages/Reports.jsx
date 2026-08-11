import { useEffect, useState } from 'react';
import { FileDown, FileSpreadsheet, Users2 } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { fetchAttendanceReport, fetchUsers } from '../services/api';
import { StatusPie } from '../components/AttendanceCharts';
import AttendanceTable from '../components/AttendanceTable';
import Loader from '../components/Loader';

const typeLabels = { daily: 'Daily', weekly: 'Weekly (7 days)', monthly: 'Monthly (30 days)' };

const Reports = () => {
  const [type, setType] = useState('daily');
  const [userId, setUserId] = useState('');
  const [users, setUsers] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers({}).then(setUsers);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchAttendanceReport({ type, userId: userId || undefined })
      .then(setReport)
      .finally(() => setLoading(false));
  }, [type, userId]);

  const exportPdf = () => {
    if (!report) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('SmartFace AI - Attendance Report', 14, 18);
    doc.setFontSize(10);
    doc.text(`${typeLabels[type]} | ${new Date(report.from).toLocaleDateString()} - ${new Date(report.to).toLocaleDateString()}`, 14, 25);

    autoTable(doc, {
      startY: 32,
      head: [['Name', 'Roll No.', 'Department', 'Date', 'Status', 'Check-in']],
      body: report.records.map((r) => [
        r.user?.name || '—',
        r.user?.rollNumber || '—',
        r.department || '—',
        new Date(r.date).toLocaleDateString(),
        r.status,
        r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : '—',
      ]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [34, 211, 238] },
    });

    doc.save(`attendance-report-${type}-${Date.now()}.pdf`);
  };

  const exportExcel = () => {
    if (!report) return;
    const rows = report.records.map((r) => ({
      Name: r.user?.name || '',
      'Roll No.': r.user?.rollNumber || '',
      Department: r.department || '',
      Date: new Date(r.date).toLocaleDateString(),
      Status: r.status,
      'Check-in': r.checkInTime ? new Date(r.checkInTime).toLocaleTimeString() : '',
      Method: r.method,
      'Confidence %': r.confidenceScore ?? '',
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    XLSX.writeFile(workbook, `attendance-report-${type}-${Date.now()}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Reports</h1>
          <p className="text-sm text-graphite-900/60 dark:text-mist-50/60">
            Generate and export attendance reports.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportPdf} disabled={!report} className="btn-secondary disabled:opacity-50">
            <FileDown size={15} /> PDF
          </button>
          <button onClick={exportExcel} disabled={!report} className="btn-secondary disabled:opacity-50">
            <FileSpreadsheet size={15} /> Excel
          </button>
        </div>
      </div>

      <div className="glass flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
        <select value={type} onChange={(e) => setType(e.target.value)} className="input-field sm:w-56">
          <option value="daily">Daily (today)</option>
          <option value="weekly">Weekly (last 7 days)</option>
          <option value="monthly">Monthly (last 30 days)</option>
        </select>
        <div className="relative flex-1 sm:max-w-xs">
          <Users2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-graphite-900/40 dark:text-mist-50/40" />
          <select value={userId} onChange={(e) => setUserId(e.target.value)} className="input-field pl-9">
            <option value="">All users</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} {u.rollNumber && `(${u.rollNumber})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="glass rounded-2xl p-5 lg:col-span-1">
              <h3 className="mb-2 font-display text-sm font-semibold">Status breakdown</h3>
              <StatusPie summary={report?.summary} />
            </div>
            <div className="glass grid grid-cols-2 gap-4 rounded-2xl p-5 content-start lg:col-span-2">
              {Object.entries(report?.summary || {}).map(([key, value]) => (
                <div key={key}>
                  <p className="text-xs uppercase tracking-wide text-graphite-900/50 dark:text-mist-50/50">{key}</p>
                  <p className="font-display text-2xl font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <AttendanceTable records={report?.records || []} />
        </>
      )}
    </div>
  );
};

export default Reports;
