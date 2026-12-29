'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('صيغة البريد الإلكتروني غير صحيحة');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (res.ok) setSent(data.message);
      else setError(data.message || 'حصل خطأ، جرّب تاني');
    } catch {
      setError('مشكلة في الاتصال، جرّب تاني');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-10 sm:py-16" dir="rtl">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-center text-[var(--ink)]">نسيت كلمة المرور؟</h1>
        <p className="mt-1 mb-6 text-center text-sm text-[var(--muted)]">
          اكتب بريدك الإلكتروني وهنبعتلك لينك لإعادة التعيين.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        {sent && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{sent}</div>
        )}

        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`h-12 w-full rounded-xl border bg-white px-4 text-right text-[15px] outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                error
                  ? 'border-red-300 focus:border-red-400 focus:ring-red-100'
                  : 'border-slate-300 focus:border-[var(--brand-500)] focus:ring-[var(--brand-100)]'
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-600)] text-base font-bold text-white transition hover:bg-[var(--brand-700)] disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                جاري الإرسال...
              </>
            ) : (
              'ابعت لينك الاستعادة'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          <Link href="/Login" className="font-bold text-[var(--brand-700)] hover:underline">
            رجوع لتسجيل الدخول
          </Link>
        </p>
      </div>
    </div>
  );
}
