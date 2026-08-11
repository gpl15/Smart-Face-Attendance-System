const statusStyles = {
  present: 'bg-scan-green/15 text-scan-green',
  late: 'bg-scan-amber/15 text-scan-amber',
  absent: 'bg-scan-red/15 text-scan-red',
  leave: 'bg-scan-blue/15 text-scan-blue',
};

const formatDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const formatTime = (d) => (d ? new Date(d).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '—');

const AttendanceTable = ({ records, showUser = true }) => {
  if (records.length === 0) {
    return (
      <div className="glass rounded-2xl p-10 text-center text-sm text-graphite-900/60 dark:text-mist-50/60">
        No attendance records found.
      </div>
    );
  }

  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-graphite-900/10 dark:border-white/10 text-xs uppercase tracking-wide text-graphite-900/50 dark:text-mist-50/50">
              {showUser && <th className="px-4 py-3 font-medium">Name</th>}
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Check-in</th>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id} className="border-b border-graphite-900/5 last:border-0 dark:border-white/5">
                {showUser && (
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.user?.name || '—'}</p>
                    <p className="text-xs text-graphite-900/50 dark:text-mist-50/50">
                      {r.user?.rollNumber} {r.department && `· ${r.department}`}
                    </p>
                  </td>
                )}
                <td className="px-4 py-3 font-mono text-xs">{formatDate(r.date)}</td>
                <td className="px-4 py-3">
                  <span className={`badge capitalize ${statusStyles[r.status]}`}>{r.status}</span>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{formatTime(r.checkInTime)}</td>
                <td className="px-4 py-3 text-xs capitalize text-graphite-900/60 dark:text-mist-50/60">
                  {r.method.replace('-', ' ')}
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  {r.confidenceScore != null ? `${Math.round(r.confidenceScore)}%` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttendanceTable;
