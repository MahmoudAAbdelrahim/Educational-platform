'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) return setError('كلمة المرور لازم 6 حروف على الأقل');
    if (password !== confirm) return setError('كلمتا المرور مش متطابقتين');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setDone(data.message);
        setTimeout(() => router.push('/Login'), 1200);
      } else {
        setError(data.message || 'حصل خطأ، جرّب تاني');
      }
    } catch {
      setError('مشكلة في الاتصال، جرّب تاني');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-10 sm:py-16" dir="rtl">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-center text-[var(--ink)]">كلمة مرور جديدة</h1>
        <p className="mt-1 mb-6 text-center text-sm text-[var(--muted)]">اختار كلمة مرور قوية لحسابك.</p>

        {!token && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            اللينك ناقص توكن الاستعادة. اطلب لينك جديد من صفحة «نسيت كلمة المرور».
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        {done && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{done}</div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
              كلمة المرور الجديدة
            </label>
            <div className="relative">
              <input
                id="password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6 حروف على الأقل"
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 pl-11 text-[15px] outline-none transition focus:border-[var(--brand-500)] focus:ring-4 focus:ring-[var(--brand-100)]"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                className="absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm" className="mb-1.5 block text-sm font-semibold text-[var(--ink)]">
              تأكيد كلمة المرور
            </label>
            <input
              id="confirm"
              type={show ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="أعد كتابة كلمة المرور"
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] outline-none transition focus:border-[var(--brand-500)] focus:ring-4 focus:ring-[var(--brand-100)]"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-600)] text-base font-bold text-white transition hover:bg-[var(--brand-700)] disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                جاري الحفظ...
              </>
            ) : (
              'حفظ كلمة المرور'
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">جاري التحميل...</div>}>
      <ResetForm />
    </Suspense>
  );
}
