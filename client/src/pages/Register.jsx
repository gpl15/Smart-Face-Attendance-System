import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ScanFace } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', department: '', rollNumber: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-mist-50 px-4 py-10 dark:bg-graphite-950">
      <div className="pointer-events-none fixed left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-scan-gradient opacity-10 blur-[100px]" />

      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-scan-gradient text-graphite-950">
            <ScanFace size={17} />
          </span>
          <span className="font-display text-lg font-semibold">SmartFace AI</span>
        </Link>

        <div className="glass rounded-2xl p-7">
          <h1 className="font-display text-xl font-semibold">Create your account</h1>
          <p className="mt-1 text-sm text-graphite-900/60 dark:text-mist-50/60">
            Self sign-up creates a student or employee account. Admin/teacher accounts are added
            by an existing admin from the dashboard.
          </p>

          {error && <div className="mt-4 rounded-lg bg-scan-red/10 px-3.5 py-2.5 text-sm text-scan-red">{error}</div>}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Name</label>
              <input name="name" required value={form.name} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Email</label>
              <input type="email" name="email" required value={form.email} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Password</label>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                className="input-field"
                placeholder="At least 6 characters"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">I am a</label>
                <select name="role" value={form.role} onChange={handleChange} className="input-field">
                  <option value="student">Student</option>
                  <option value="employee">Employee</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">Roll no. / ID</label>
                <input name="rollNumber" value={form.rollNumber} onChange={handleChange} className="input-field" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-graphite-900/60 dark:text-mist-50/60">
                Department / Class
              </label>
              <input name="department" value={form.department} onChange={handleChange} className="input-field" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
              {loading ? 'Creating account…' : (<><UserPlus size={16} /> Create account</>)}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-sm text-graphite-900/60 dark:text-mist-50/60">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-scan-blue dark:text-scan-cyan">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
