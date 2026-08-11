import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Moon, LogOut, User, ChevronDown, Menu, ScanFace } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-graphite-900/5 dark:border-white/5 bg-white/70 dark:bg-graphite-950/70 backdrop-blur-xl px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 hover:bg-graphite-900/5 dark:hover:bg-white/5 md:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-scan-gradient text-graphite-950">
            <ScanFace size={17} />
          </span>
          <span className="hidden font-display text-lg font-semibold sm:inline">SmartFace AI</span>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 hover:bg-graphite-900/5 dark:hover:bg-white/5 transition-colors"
          aria-label="Toggle dark mode"
        >
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-graphite-900/5 dark:hover:bg-white/5 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-scan-gradient text-sm font-semibold text-graphite-950">
              {user?.profileImage ? (
                <img
                  src={`${import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000'}${user.profileImage}`}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                user?.name?.[0]?.toUpperCase() || <User size={16} />
              )}
            </div>
            <span className="hidden text-sm font-medium sm:inline">{user?.name}</span>
            <ChevronDown size={14} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl glass p-1.5 animate-popIn" onMouseLeave={() => setMenuOpen(false)}>
              <div className="px-3 py-2 text-xs text-graphite-900/50 dark:text-mist-50/50 truncate">
                {user?.email}
                <span className="ml-1.5 badge bg-scan-gradient-soft text-scan-blue capitalize">{user?.role}</span>
              </div>
              <Link
                to="/dashboard/profile"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-graphite-900/5 dark:hover:bg-white/10"
              >
                <User size={15} /> Profile
              </Link>
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-scan-red hover:bg-scan-red/10 transition-colors"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
