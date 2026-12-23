import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  Home,
  Lock,
  ShieldAlert,
  User as UserIcon,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { DemoAccountOption, fetchDemoAccounts } from '../services/authService';
import { getPostLoginPath } from '../services/authorizationService';
import { JIT_ASSETS } from '../constants/assets';
import { PortalType } from '../types';

interface LoginPageProps {
  portal?: PortalType;
}

const PORTAL_META: Record<
  PortalType,
  { title: string; badge: string; subtitle: string; accentClass: string; Icon: typeof Building2 }
> = {
  admin: {
    title: 'College Administration Login',
    badge: 'College Administration Portal',
    subtitle: 'Sign in for college-level administration and overall hostel oversight.',
    accentClass: 'text-[#741B35]',
    Icon: Building2,
  },
  boys: {
    title: 'Boys Hostel Login',
    badge: 'Boys Hostel Management Portal',
    subtitle: 'Sign in for Boys Hostel Admin, Warden, and resident students.',
    accentClass: 'text-[#102C54]',
    Icon: Home,
  },
  girls: {
    title: 'Girls Hostel Login',
    badge: 'Girls Hostel Management Portal',
    subtitle: 'Sign in for Girls Hostel Admin, Warden, and resident students.',
    accentClass: 'text-[#741B35]',
    Icon: Home,
  },
};

export function LoginPage({ portal = 'admin' }: LoginPageProps) {
  const navigate = useNavigate();
  const { login, demoLogin, user, hasConfiguredAccounts } = useApp();
  const meta = PORTAL_META[portal];
  const PortalIcon = meta.Icon;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccountOption[]>([]);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError('');
    setSelectedDemo(null);
    setUsername('');
    setPassword('');
    fetchDemoAccounts(portal).then((accounts) => {
      if (active) setDemoAccounts(accounts);
    });
    return () => {
      active = false;
    };
  }, [portal]);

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

    // If user selected a demo account card and left password blank, authenticate via demo endpoint
    if (selectedDemo && selectedDemo === username.trim().toLowerCase() && !password) {
      setSubmitting(true);
      const demoRes = await demoLogin(selectedDemo, portal);
      setSubmitting(false);
      if (!demoRes.ok) {
        setError(demoRes.error);
        return;
      }
      navigate(getPostLoginPath(demoRes.user), { replace: true });
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const res = await login(username, password, portal);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    navigate(getPostLoginPath(res.user), { replace: true });
  };

  const handleDemoQuickSelect = async (account: DemoAccountOption) => {
    setError('');
    setUsername(account.username);
    setPassword('');
    setSelectedDemo(account.username.toLowerCase());
    setSubmitting(true);
    const res = await demoLogin(account.username, portal);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(getPostLoginPath(res.user), { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F1E3]/70 flex flex-col">
      <header className="bg-[#FFFDF5] border-b border-[#102C54]/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo variant="dark" size="sm" />
          </Link>
          <div className="flex items-center gap-5 text-xs sm:text-sm font-medium">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[#102C54] hover:text-[#741B35] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 lg:py-14">
        <div
          className={`w-full ${
            demoAccounts.length > 0 ? 'max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6' : 'max-w-md'
          }`}
        >
          {/* Login Card */}
          <div
            className={`${
              demoAccounts.length > 0 ? 'lg:col-span-6' : ''
            } bg-[#FFFDF5] border border-[#102C54]/15 rounded-lg p-7 sm:p-8 shadow-sm`}
          >
            <div className="flex flex-col items-center text-center pb-6 border-b border-[#102C54]/10">
              <img
                src={JIT_ASSETS.logo}
                alt="Jansons Institute of Technology logo"
                referrerPolicy="no-referrer"
                className="h-16 w-16 object-contain bg-white rounded-full"
              />
              <p className={`mt-3.5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase ${meta.accentClass}`}>
                <PortalIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {meta.badge}
              </p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#0B1F3D]">
                {meta.title}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-[#0B1F3D]/70 leading-relaxed">
                {meta.subtitle}
              </p>
            </div>

            {user && (
              <div className="mt-5 p-3.5 rounded-md bg-[#F5F1E3] border border-[#D5A642]/45 text-xs text-[#0B1F3D] text-center">
                Currently signed in as <strong>{user.name}</strong>.{' '}
                <Link
                  to={getPostLoginPath(user)}
                  className="font-semibold text-[#102C54] underline underline-offset-2"
                >
                  Open workspace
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

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold text-[#102C54] mb-1.5"
                >
                  Username or Institutional Email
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
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (selectedDemo && e.target.value.trim().toLowerCase() !== selectedDemo) {
                        setSelectedDemo(null);
                      }
                    }}
                    placeholder="Enter username or email"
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

            {/* Switch Portal Links */}
            <div className="mt-6 pt-5 border-t border-[#102C54]/10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-[#0B1F3D]/65">
              <span>Other portals:</span>
              {portal !== 'admin' && (
                <Link to="/admin/login" className="font-semibold text-[#102C54] hover:text-[#741B35] underline underline-offset-2">
                  College Admin
                </Link>
              )}
              {portal !== 'boys' && (
                <Link to="/boys-hostel/login" className="font-semibold text-[#102C54] hover:text-[#741B35] underline underline-offset-2">
                  Boys Hostel
                </Link>
              )}
              {portal !== 'girls' && (
                <Link to="/girls-hostel/login" className="font-semibold text-[#102C54] hover:text-[#741B35] underline underline-offset-2">
                  Girls Hostel
                </Link>
              )}
            </div>
          </div>

          {/* Demo Credentials Panel (development/demo mode served securely from backend) */}
          {demoAccounts.length > 0 && (
            <div className="lg:col-span-6 bg-[#102C54] text-[#FFFDF5] border border-[#102C54]/20 rounded-lg p-7 sm:p-8 flex flex-col justify-between shadow-sm">
              <div>
                <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#E8CA82]">
                  Development / Demo Mode
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#FFFDF5]">
                  Demo Credentials
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#FFFDF5]/78">
                  Select a role below to automatically fill its demo account and sign in to this
                  portal using server-verified session authentication.
                </p>

                <div className="mt-6 space-y-3">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.username}
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDemoQuickSelect(acc)}
                      className={`w-full text-left p-4 rounded-md border transition-colors ${
                        selectedDemo === acc.username.toLowerCase()
                          ? 'bg-[#1B3F72] border-[#E8CA82]/60'
                          : 'bg-[#0B1F3D]/70 border-[#FFFDF5]/15 hover:bg-[#1B3F72]/80 hover:border-[#E8CA82]/45'
                      } disabled:opacity-60`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-[#FFFDF5]">{acc.label}</p>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E8CA82] whitespace-nowrap">
                          Demo Login
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-xs text-[#E8CA82]/90">{acc.username}</p>
                      <p className="mt-1 text-[11px] text-[#FFFDF5]/70 leading-relaxed">
                        {acc.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-6 pt-4 border-t border-[#FFFDF5]/12 text-[11px] text-[#FFFDF5]/60 leading-relaxed">
                Passwords are stored only as salted bcrypt hashes on the backend server. Set{' '}
                <span className="font-mono text-[#E8CA82]/90">DEMO_MODE=false</span> in production
                to disable quick demo sign-in.
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="py-5 text-center text-xs text-[#0B1F3D]/55 border-t border-[#102C54]/10 bg-[#FFFDF5]">
        Jansons Institute of Technology, Coimbatore · JIT Management
      </footer>
    </div>
  );
}
