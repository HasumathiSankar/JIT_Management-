import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldAlert, User as UserIcon } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { getDefaultDashboardPath } from '../services/authorizationService';
import { JIT_ASSETS } from '../constants/assets';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, user, hasConfiguredAccounts } = useApp();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!hasConfiguredAccounts) {
      setError('No account has been configured. Please contact the Director or system administrator.');
      return;
    }

    if (!username.trim()) {
      setError('Please enter your username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const res = await login(username, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    navigate(getDefaultDashboardPath(res.user.role), { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F1E3]/70 flex flex-col">
      <header className="bg-[#FFFDF5] border-b border-[#102C54]/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo variant="dark" size="sm" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#102C54] hover:text-[#741B35] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12 lg:py-16">
        <div className="w-full max-w-md bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg p-7 sm:p-9 shadow-sm">
          <div className="flex flex-col items-center text-center pb-6 border-b border-[#102C54]/10">
            <img
              src={JIT_ASSETS.logo}
              alt="Jansons Institute of Technology logo"
              referrerPolicy="no-referrer"
              className="h-20 w-20 object-contain bg-white rounded-full"
            />
            <p className="mt-4 text-xs font-medium tracking-[0.14em] uppercase text-[#741B35]">
              Jansons Institute of Technology
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#0B1F3D]">
              Sign in
            </h1>
            <p className="mt-1.5 text-sm text-[#0B1F3D]/70 leading-relaxed">
              Enter your assigned username and password to access your dashboard.
            </p>
          </div>

          {user && (
            <div className="mt-5 p-3.5 rounded-md bg-[#F5F1E3] border border-[#D5A642]/45 text-xs text-[#0B1F3D] text-center">
              Currently signed in as <strong>{user.name}</strong>.{' '}
              <Link
                to={getDefaultDashboardPath(user.role)}
                className="font-semibold text-[#102C54] underline underline-offset-2"
              >
                Open dashboard
              </Link>
            </div>
          )}

          {!hasConfiguredAccounts && !error && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 p-3.5 rounded-md bg-[#F5F1E3] border border-[#D5A642]/50 text-xs leading-relaxed text-[#0B1F3D]"
            >
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#B68A2B]" aria-hidden="true" />
              <span>
                No account has been configured. Please contact the Director or system administrator.
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 p-3.5 rounded-md bg-[#741B35]/8 border border-[#741B35]/25 text-xs text-[#561226]"
            >
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#741B35]" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-semibold text-[#102C54] mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <UserIcon
                  className="h-4 w-4 text-[#102C54]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full h-11 pl-10 pr-3 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] placeholder:text-[#0B1F3D]/40 focus:border-[#102C54] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#102C54] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="h-4 w-4 text-[#102C54]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 pl-10 pr-11 rounded-md border border-[#102C54]/20 bg-[#FFFDF5] text-sm text-[#0B1F3D] placeholder:text-[#0B1F3D]/40 focus:border-[#102C54] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#102C54]/60 hover:text-[#0B1F3D]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-md bg-[#102C54] text-[#FFFDF5] text-sm font-semibold hover:bg-[#0B1F3D] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-[#0B1F3D]/55 border-t border-[#102C54]/10 bg-[#FFFDF5]">
        Jansons Institute of Technology, Coimbatore · JIT Management
      </footer>
    </div>
  );
}
