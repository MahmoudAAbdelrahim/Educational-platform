'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('deviceId')) {
      localStorage.setItem('deviceId', crypto.randomUUID());
    }
  }, []);

  const validate = () => {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'اكتب البريد الإلكتروني';
    else if (!EMAIL_RE.test(email.trim())) next.email = 'صيغة البريد الإلكتروني غير صحيحة';
    if (!password) next.password = 'اكتب كلمة المرور';
    else if (password.length < 6) next.password = 'كلمة المرور لازم 6 حروف على الأقل';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    if (!validate()) return;

    setLoading(true);
    try {
      const deviceId = localStorage.getItem('deviceId');
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, deviceId }),
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem(
          'user',
          JSON.stringify({
            _id: data.user._id.toString(),
            name: data.user.name,
            email: data.user.email,
            phone: data.user.phone,
            image: data.user.image || null,
            role: data.user.role || 'user',
            deviceId,
          })
        );
        setSuccess('تم تسجيل الدخول، جاري التحويل...');
        setTimeout(() => {
          window.location.href = localStorage.getItem('redirect') || '/';
        }, 350);
      } else {
        setErrors({ form: data.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
      }
    } catch {
      setErrors({ form: 'مشكلة في الاتصال، جرّب تاني' });
    } finally {
      setLoading(false);
    }
  };

  const inputBase =
    'h-12 w-full rounded-xl border bg-white px-4 text-[15px] outline-none transition placeholder:text-slate-400 focus:ring-4';

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-10 sm:py-16" dir="rtl">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold text-[var(--ink)]">تسجيل الدخول</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">كمّل من حيث ما وقفت في CodiX Academy</p>
          </div>

          {/* تبويبات */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <span className="rounded-lg bg-white px-3 py-2 text-center text-sm font-bold text-[var(--brand-700)] shadow-sm">
              دخول
            </span>
            <Link
              href="/Signup"
              className="rounded-lg px-3 py-2 text-center text-sm font-semibold text-slate-600 transition hover:text-[var(--brand-700)]"
            >
              حساب جديد
            </Link>
          </div>

          {errors.form && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errors.form}
            </div>
          )}
          {success && (
            <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={18} />
                <input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={`${inputBase} pr-10 pl-4 text-right ${
                    errors.email
                      ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-[var(--brand-500)] focus:ring-[var(--brand-100)]'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-semibold text-[var(--ink)]">
                  كلمة المرور
                </label>
                <Link href="/forgot-password" className="text-xs font-semibold text-[var(--brand-700)] hover:underline">
                  نسيت كلمة المرور؟
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={18} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputBase} pr-10 pl-11 ${
                    errors.password
                      ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                      : 'border-slate-300 focus:border-[var(--brand-500)] focus:ring-[var(--brand-100)]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-600)] text-base font-bold text-white transition hover:bg-[var(--brand-700)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  جاري الدخول...
                </>
              ) : (
                'دخول'
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-semibold text-slate-400">أو</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <a
            href="/api/auth/google"
            className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[var(--ink)] transition hover:bg-slate-50"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            الدخول بجوجل
          </a>

          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            معندكش حساب؟{' '}
            <Link href="/Signup" className="font-bold text-[var(--brand-700)] hover:underline">
              أنشئ حساب جديد
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
