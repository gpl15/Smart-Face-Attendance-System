import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  ScanFace,
  Users,
  ClipboardList,
  FileBarChart,
  UserCircle,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const linksByRole = {
  admin: [
    { to: '/dashboard', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/dashboard/scan', label: 'Face Attendance', icon: ScanFace },
    { to: '/dashboard/students', label: 'Manage Users', icon: Users },
    { to: '/dashboard/attendance', label: 'Attendance', icon: ClipboardList },
    { to: '/dashboard/reports', label: 'Reports', icon: FileBarChart },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
  ],
  teacher: [
    { to: '/dashboard', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/dashboard/scan', label: 'Face Attendance', icon: ScanFace },
    { to: '/dashboard/students', label: 'Manage Users', icon: Users },
    { to: '/dashboard/attendance', label: 'Attendance', icon: ClipboardList },
    { to: '/dashboard/reports', label: 'Reports', icon: FileBarChart },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
  ],
  student: [
    { to: '/dashboard', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/dashboard/attendance', label: 'My Attendance', icon: ClipboardList },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
  ],
  employee: [
    { to: '/dashboard', label: 'Overview', icon: LayoutGrid, end: true },
    { to: '/dashboard/attendance', label: 'My Attendance', icon: ClipboardList },
    { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
  ],
};

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();
  const links = linksByRole[user?.role] || linksByRole.student;

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed z-50 md:z-0 md:static h-full md:h-auto w-64 shrink-0 border-r border-graphite-900/5 dark:border-white/5 bg-white/80 dark:bg-graphite-950/80 backdrop-blur-xl transition-transform duration-300 md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 md:hidden">
          <span className="font-display font-semibold">Menu</span>
          <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-graphite-900/5 dark:hover:bg-white/5">
            <X size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-scan-gradient text-graphite-950 shadow-md shadow-scan-cyan/25'
                    : 'text-graphite-900/70 dark:text-mist-50/70 hover:bg-graphite-900/5 dark:hover:bg-white/5'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-xl bg-scan-gradient-soft p-4">
          <div className="mb-1.5 flex items-center gap-1.5 text-scan-blue dark:text-scan-cyan">
            <Sparkles size={15} />
            <span className="text-xs font-semibold">How recognition works</span>
          </div>
          <p className="text-xs text-graphite-900/70 dark:text-mist-50/70">
            Faces are matched entirely in your browser against registered face data — no images
            are sent to a third party.
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
