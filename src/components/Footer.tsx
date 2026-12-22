import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="inline-flex rounded-xl bg-white px-3 py-2 dark:bg-navy-800">
              <Logo />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Medlivo connects patients across Pakistan with verified PMC-licensed specialists for
              fast, transparent online appointment booking.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-accent-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="transition-colors hover:text-accent-400">
                  Find Doctors
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition-colors hover:text-accent-400">
                  Patient Sign In
                </Link>
              </li>
              <li>
                <Link to="/login?portal=doctor" className="transition-colors hover:text-accent-400">
                  Doctor Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-accent-400">
                  Patient Registration
                </Link>
              </li>
              <li>
                <Link to="/register-doctor" className="transition-colors hover:text-accent-400">
                  Doctor Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Popular Specialties
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/doctors?specialty=Cardiology"
                  className="transition-colors hover:text-accent-400"
                >
                  Cardiology
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors?specialty=Dermatology"
                  className="transition-colors hover:text-accent-400"
                >
                  Dermatology
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors?specialty=Pediatrics"
                  className="transition-colors hover:text-accent-400"
                >
                  Pediatrics
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors?specialty=Orthopedics"
                  className="transition-colors hover:text-accent-400"
                >
                  Orthopedics
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact Pakistan Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <span>Gulberg III, Lahore • Clifton, Karachi • F-8 Markaz, Islamabad</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent-400" />
                <span>+92 300 1234567</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent-400" />
                <span>care@medlivo.pk</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Medlivo Healthcare Pakistan. All rights reserved.</p>
          <p>Your Health, Just a Click Away.</p>
        </div>
      </div>
    </footer>
  );
}
