'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function WalletPage() {
  const router = useRouter();
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', name: '' });
  const [amount, setAmount] = useState(100);

  const load = async () => {
    const res = await fetch('/api/wallet');
    if (res.status === 401) return router.push('/Login');
    const data = await res.json();
    setBalance(data.balance ?? 0);
    setTransactions(data.transactions || []);
    setLoading(false);
  };

  useEffect(() => {
    if (!localStorage.getItem('user')) return router.push('/Login');
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deposit = async (method, value) => {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch('/api/wallet/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: value, method }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'فشل الشحن');
      setMsg(data.message);
      await load();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  const payWithCard = async (e) => {
    e.preventDefault();
    const digits = card.number.replace(/\s/g, '');
    if (digits === '4000000000000002') {
      setMsg('الكارت اترفض (محاكاة فشل) — جرّب 4242 4242 4242 4242');
      return;
    }
    if (digits !== '4242424242424242') {
      setMsg('في الوضع التجريبي استخدم 4242 4242 4242 4242');
      return;
    }
    await deposit('demo-card', Number(amount));
  };

  if (loading) {
    return <div className="p-10 text-center text-slate-600">جاري تحميل المحفظة...</div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
      <h1 className="text-2xl font-bold text-[var(--ink)] mb-1">محفظتي</h1>
      <p className="text-sm text-[var(--muted)] mb-6">كل عمليات الشحن هنا تجريبية — مفيش أي خصم حقيقي.</p>

      <div className="rounded-2xl bg-[var(--brand-500)] text-white p-6 shadow mb-6">
        <div className="text-sm opacity-90">الرصيد الحالي</div>
        <div className="text-4xl font-extrabold mt-1">{Number(balance).toLocaleString('ar-EG')} ج.م</div>
      </div>

      {msg && (
        <div className="mb-5 rounded-xl border border-[var(--brand-200)] bg-[var(--brand-50)] px-4 py-3 text-sm text-[var(--brand-800)]">
          {msg}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-6">
        <h2 className="font-bold mb-3 text-[var(--ink)]">شحن سريع (تجريبي)</h2>
        <a
          href="/wallet/fawry"
          className="mb-3 inline-block rounded-xl border border-[var(--brand-300)] px-4 py-2 text-sm font-semibold text-[var(--brand-700)]"
        >
          أو ادفع عبر فوري (محاكاة)
        </a>
        <div className="flex flex-wrap gap-2">
          {[100, 250, 500].map((v) => (
            <button
              key={v}
              disabled={busy}
              onClick={() => deposit('demo-quick', v)}
              className="rounded-xl bg-[var(--brand-600)] px-4 py-2 text-white text-sm font-semibold disabled:opacity-50"
            >
              اشحن {v} جنيه تجريبي
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 mb-6">
        <h2 className="font-bold mb-1 text-[var(--ink)]">الدفع بكارت (تجريبي)</h2>
        <p className="text-xs text-[var(--muted)] mb-4">
          تجريبي - لا يتم خصم أي مبلغ. استخدم 4242 4242 4242 4242 للنجاح، و4000 0000 0000 0002 للفشل.
        </p>
        <form onSubmit={payWithCard} className="grid gap-3 sm:grid-cols-2">
          <input
            className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2"
            placeholder="اسم صاحب الكارت"
            value={card.name}
            onChange={(e) => setCard({ ...card, name: e.target.value })}
          />
          <input
            className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 tracking-widest"
            placeholder="4242 4242 4242 4242"
            inputMode="numeric"
            value={card.number}
            onChange={(e) => setCard({ ...card, number: e.target.value })}
          />
          <input
            className="rounded-lg border border-slate-300 px-3 py-2"
            placeholder="MM/YY"
            value={card.expiry}
            onChange={(e) => setCard({ ...card, expiry: e.target.value })}
          />
          <input
            className="rounded-lg border border-slate-300 px-3 py-2"
            placeholder="CVC"
            value={card.cvc}
            onChange={(e) => setCard({ ...card, cvc: e.target.value })}
          />
          <input
            type="number"
            min="1"
            max="5000"
            className="rounded-lg border border-slate-300 px-3 py-2"
            placeholder="المبلغ"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-[var(--ink)] px-4 py-2 text-white font-semibold disabled:opacity-50"
          >
            ادفع (تجريبي)
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold mb-3 text-[var(--ink)]">سجل الحركات</h2>
        {transactions.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">مفيش حركات لحد الآن.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {transactions.map((t) => (
              <li key={t._id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <div className="text-[var(--ink)]">{t.description || t.type}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {new Date(t.createdAt).toLocaleString('ar-EG')}
                  </div>
                </div>
                <div className={t.amount < 0 ? 'text-red-600 font-semibold' : 'text-green-700 font-semibold'}>
                  {t.amount < 0 ? '-' : '+'}
                  {Math.abs(t.amount).toLocaleString('ar-EG')} ج.م
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
