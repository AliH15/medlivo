import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2, LogIn, Stethoscope, User } from 'lucide-react';
import { MainLayout } from '../../layouts/MainLayout';
import { supabase } from '../../lib/supabase';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialPortal = searchParams.get('portal') === 'doctor' ? 'doctor' : 'patient';

  const [portal, setPortal] = useState<'patient' | 'doctor'>(initialPortal);
  const explicitRedirect = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (explicitRedirect) {
        navigate(explicitRedirect, { replace: true });
        return;
      }

      // Resolve role from public.users for accurate dashboard redirect
      let role = portal;
      if (data.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profile?.role === 'admin') {
          navigate('/dashboard/admin', { replace: true });
          return;
        }
        if (profile?.role === 'doctor') {
          role = 'doctor';
        } else {
          role = 'patient';
        }
      }

      navigate(role === 'doctor' ? '/dashboard/doctor' : '/dashboard/patient', {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout>
      <section className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="card-surface p-7 sm:p-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
              {portal === 'doctor' ? 'Doctor Portal' : 'Patient Portal'}
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold text-navy-900 dark:text-white">
              Sign In to Medlivo
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {portal === 'doctor'
                ? 'Manage your appointments, clinic slots, and medical profile.'
                : 'Access your upcoming appointments and medical visit history.'}
            </p>
          </div>

          {/* Patient / Doctor Portal Switcher */}
          <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1 dark:bg-navy-900">
            <button
              type="button"
              onClick={() => setPortal('patient')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                portal === 'patient'
                  ? 'bg-white text-primary-700 shadow-sm dark:bg-navy-800 dark:text-primary-400'
                  : 'text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Patient Sign In
            </button>
            <button
              type="button"
              onClick={() => setPortal('doctor')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                portal === 'doctor'
                  ? 'bg-white text-primary-700 shadow-sm dark:bg-navy-800 dark:text-primary-400'
                  : 'text-slate-600 hover:text-navy-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5" />
              Doctor Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  {portal === 'doctor' ? 'Sign In to Doctor Dashboard' : 'Sign In to Patient Dashboard'}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
            <p>
              New Patient?{' '}
              <Link
                to="/register"
                className="font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                Create Patient Account
              </Link>
            </p>
            <p>
              Are you a Doctor?{' '}
              <Link
                to="/register-doctor"
                className="font-semibold text-accent-600 hover:text-accent-700 dark:text-accent-400"
              >
                Register Doctor & Degree
              </Link>
            </p>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
