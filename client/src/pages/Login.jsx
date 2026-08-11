import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ScanFace } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-mist-50 px-4 dark:bg-graphite-950">
      <div className="pointer-events-none fixed left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-scan-gradient opacity-10 blur-[100px]" />

      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-scan-gradient text-graphite-950">
            <ScanFace size={17} />
          </span>
          <span className="font-display text-lg font-semibold">SmartFace AI</span>
        </Link>

        <div className="glass rounded-2xl p-7">
          <h1 className="font-display text-xl font-semibold">Welcome back</h1>
          <p className="mt-1 text-sm text-graphite-900/60 dark:text-mist-50/60">Log in to your account.</p>

          {error && <div className="mt-4 rounded-lg bg-scan-red/10 px-3.5 py-2.5 text-sm text-scan-red">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-scan-blue dark:text-scan-cyan">
                  Forgot?
                </Link>
              </div>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
              {loading ? 'Signing in…' : (<><LogIn size={16} /> Sign in</>)}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-graphite-900/60 dark:text-mist-50/60">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-scan-blue dark:text-scan-cyan">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
