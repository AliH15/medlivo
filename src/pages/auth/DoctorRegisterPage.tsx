import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Stethoscope } from 'lucide-react';
import { MainLayout } from '../../layouts/MainLayout';
import { apiRequest } from '../../services/api';
import { supabase } from '../../lib/supabase';
import { MEDICAL_SPECIALTIES, PAKISTAN_CITIES } from '../../data/homepageData';

export function DoctorRegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [specialty, setSpecialty] = useState('Cardiology');
  const [qualification, setQualification] = useState('');
  const [experienceYears, setExperienceYears] = useState(5);
  const [consultationFeePkr, setConsultationFeePkr] = useState(2500);
  const [clinicName, setClinicName] = useState('');
  const [clinicAddress, setClinicAddress] = useState('');
  const [city, setCity] = useState('Lahore');
  const [imageUrl, setImageUrl] = useState('');
  const [about, setAbout] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');

    if (fullName.trim().length < 3) {
      setError('Please enter your full name (e.g. Dr. Ayesha Khan).');
      return;
    }

    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!/^(?:\+92|0)3\d{9}$/.test(cleanPhone)) {
      setError('Enter a valid Pakistani mobile number (e.g. 03001234567).');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await apiRequest('/doctors/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          phone: cleanPhone,
          specialty,
          qualification: qualification.trim(),
          experienceYears: Number(experienceYears),
          consultationFeePkr: Number(consultationFeePkr),
          clinicName: clinicName.trim(),
          clinicAddress: clinicAddress.trim(),
          city,
          imageUrl: imageUrl.trim() || undefined,
          about: about.trim() || undefined,
        }),
      });

      // Automatically sign the doctor in and open Doctor Dashboard
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      setSuccess(true);
      if (!signInError) {
        setTimeout(() => navigate('/dashboard/doctor', { replace: true }), 900);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to register doctor account right now.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <MainLayout>
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="card-surface p-7 sm:p-8">
          {success ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-50 text-accent-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="mt-4 text-2xl font-extrabold text-navy-900 dark:text-white">
                Doctor Account & Degree Registered
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Your specialist profile is now live. Redirecting to your Doctor Dashboard...
              </p>
              <Link to="/dashboard/doctor" className="btn-primary mt-6">
                Open Doctor Dashboard
              </Link>
            </div>
          ) : (
            <>
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-wider text-accent-600 dark:text-accent-400">
                  Doctor Onboarding
                </span>
                <h1 className="mt-1.5 text-2xl font-extrabold text-navy-900 dark:text-white sm:text-3xl">
                  Register Doctor Account & Degree
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                  Create your specialist account, add your medical degree, and manage clinic slots.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="doc-name"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Full Name *
                    </label>
                    <input
                      id="doc-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. Ayesha Khan"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="doc-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Mobile Number (PK) *
                    </label>
                    <input
                      id="doc-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03001234567"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="doc-email"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Email Address *
                    </label>
                    <input
                      id="doc-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="doctor@medlivo.pk"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="doc-password"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Password *
                    </label>
                    <input
                      id="doc-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="doc-specialty"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Specialty *
                    </label>
                    <select
                      id="doc-specialty"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    >
                      {MEDICAL_SPECIALTIES.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="doc-degree"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Medical Degree / Qualification *
                    </label>
                    <input
                      id="doc-degree"
                      type="text"
                      required
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      placeholder="MBBS, FCPS (Cardiology)"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="doc-exp"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Experience (Years)
                    </label>
                    <input
                      id="doc-exp"
                      type="number"
                      min={0}
                      required
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="doc-fee"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Fee (PKR)
                    </label>
                    <input
                      id="doc-fee"
                      type="number"
                      min={0}
                      required
                      value={consultationFeePkr}
                      onChange={(e) => setConsultationFeePkr(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="doc-city"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      City
                    </label>
                    <select
                      id="doc-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    >
                      {PAKISTAN_CITIES.filter((c) => c !== 'All Cities').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="doc-clinic"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Clinic / Hospital Name *
                    </label>
                    <input
                      id="doc-clinic"
                      type="text"
                      required
                      value={clinicName}
                      onChange={(e) => setClinicName(e.target.value)}
                      placeholder="Shifa Medical Centre"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="doc-address"
                      className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                    >
                      Clinic Address *
                    </label>
                    <input
                      id="doc-address"
                      type="text"
                      required
                      value={clinicAddress}
                      onChange={(e) => setClinicAddress(e.target.value)}
                      placeholder="Gulberg III, Lahore"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="doc-image"
                    className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                  >
                    Profile Picture URL (Optional)
                  </label>
                  <input
                    id="doc-image"
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/doctor-photo.jpg"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="doc-about"
                    className="mb-1.5 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400"
                  >
                    Bio / Specialization Summary
                  </label>
                  <textarea
                    id="doc-about"
                    rows={3}
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    placeholder="Briefly describe your clinical focus..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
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
                      Registering Doctor Profile...
                    </>
                  ) : (
                    <>
                      <Stethoscope className="h-4 w-4" />
                      Create Doctor Account & Register Degree
                    </>
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
                Already registered as a Doctor?{' '}
                <Link
                  to="/login?portal=doctor"
                  className="font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  Sign In to Doctor Dashboard
                </Link>
              </p>
            </>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
