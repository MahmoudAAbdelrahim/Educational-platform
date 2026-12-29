'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function FawryDemoPage() {
  const router = useRouter();
  const [amount, setAmount] = useState(150);
  const [reference, setReference] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/wallet/fawry/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(amount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setReference(data.reference);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/wallet/fawry/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMsg(data.message + ' — جاري تحويلك للمحفظة');
      setTimeout(() => router.push('/wallet'), 1500);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10" dir="rtl">
      <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 mb-6">
        وضع تجريبي بالكامل — مفيش أي اتصال بفوري ومفيش أي مبلغ حقيقي بيتخصم.
      </div>

      <h1 className="text-2xl font-bold mb-4 text-[var(--ink)]">الدفع عبر فوري (محاكاة)</h1>

      {!reference ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <label className="block text-sm mb-2 text-[var(--muted)]">المبلغ بالجنيه</label>
          <input
            type="number"
            min="1"
            max="5000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 mb-4"
          />
          <button
            onClick={create}
            disabled={busy}
            className="w-full rounded-lg bg-[var(--brand-600)] px-4 py-2 text-white font-semibold disabled:opacity-50"
          >
            إصدار رقم مرجع
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
          <p className="text-sm text-[var(--muted)] mb-1">رقم المرجع التجريبي</p>
          <p className="text-3xl font-extrabold tracking-widest text-[var(--ink)] mb-4">{reference}</p>
          <p className="text-sm text-[var(--muted)] mb-4">
            في الواقع بتدفع الرقم ده من أي منفذ فوري. هنا اضغط تأكيد الدفع لمحاكاة الدفع.
          </p>
          <button
            onClick={confirm}
            disabled={busy}
            className="w-full rounded-lg bg-[var(--ink)] px-4 py-2 text-white font-semibold disabled:opacity-50"
          >
            تم الدفع (تجريبي)
          </button>
        </div>
      )}

      {msg && <p className="mt-4 text-sm text-[var(--brand-700)]">{msg}</p>}
    </div>
  );
}
