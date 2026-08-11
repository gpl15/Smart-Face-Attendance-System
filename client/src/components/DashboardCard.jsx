const accentMap = {
  cyan: 'from-scan-cyan/20 to-scan-cyan/5 text-scan-blue dark:text-scan-cyan',
  green: 'from-scan-green/20 to-scan-green/5 text-scan-green',
  amber: 'from-scan-amber/20 to-scan-amber/5 text-scan-amber',
  red: 'from-scan-red/20 to-scan-red/5 text-scan-red',
  magenta: 'from-scan-magenta/20 to-scan-magenta/5 text-scan-magenta',
};

const DashboardCard = ({ icon: Icon, label, value, suffix, accent = 'cyan' }) => {
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
      <div className={`absolute -right-4 -top-4 h-20 w-20 rounded-full bg-gradient-to-br ${accentMap[accent]} blur-xl`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-graphite-900/50 dark:text-mist-50/50">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-semibold">
            {value}
            {suffix && <span className="ml-0.5 text-lg">{suffix}</span>}
          </p>
        </div>
        {Icon && (
          <div className={`rounded-xl bg-gradient-to-br ${accentMap[accent]} p-2.5`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardCard;
