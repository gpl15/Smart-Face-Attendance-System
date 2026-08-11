import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ScanFace, Mail } from 'lucide-react';
import { forgotPassword } from '../services/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-mist-50 px-4 dark:bg-graphite-950">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-scan-gradient text-graphite-950">
            <ScanFace size={17} />
          </span>
          <span className="font-display text-lg font-semibold">SmartFace AI</span>
        </Link>

        <div className="glass rounded-2xl p-7">
          <h1 className="font-display text-xl font-semibold">Reset your password</h1>
          <p className="mt-1 text-sm text-graphite-900/60 dark:text-mist-50/60">
            Enter your email and we'll send you a reset link.
          </p>

          {error && <div className="mt-4 rounded-lg bg-scan-red/10 px-3.5 py-2.5 text-sm text-scan-red">{error}</div>}

          {sent ? (
            <div className="mt-5 rounded-xl bg-scan-green/10 px-4 py-3.5 text-sm text-scan-green">
              If that email is registered, a reset link has been sent. Check your inbox (and the
              server console in local dev, if SMTP isn't configured).
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-graphite-900/40 dark:text-mist-50/40" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-9"
                  placeholder="you@example.com"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          )}
        </div>

        <p className="mt-5 text-center text-sm text-graphite-900/60 dark:text-mist-50/60">
          <Link to="/login" className="font-semibold text-scan-blue dark:text-scan-cyan">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
