// شحن المحفظة — تجريبي بالكامل: مفيش أي بوابة دفع حقيقية ولا خصم فعلي
import clientPromise from '../../../../../lib/mongodb';
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getSession, unauthorized } from '../../../../../lib/auth';

const MAX_DEMO_TOPUP = 5000;

export async function POST(req) {
  const session = await getSession(req);
  if (!session) return unauthorized('لازم تسجل دخول الأول');

  try {
    const { amount, method } = await req.json();
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0) {
      return NextResponse.json({ message: 'المبلغ غير صحيح' }, { status: 400 });
    }
    if (value > MAX_DEMO_TOPUP) {
      return NextResponse.json(
        { message: `أقصى مبلغ للشحن التجريبي ${MAX_DEMO_TOPUP} جنيه` },
        { status: 400 }
      );
    }

    const allowed = ['demo-card', 'demo-fawry', 'demo-quick'];
    const payMethod = allowed.includes(method) ? method : 'demo-quick';

    const client = await clientPromise;
    const db = client.db();
    const userId = new ObjectId(session.userId);

    const updated = await db
      .collection('users')
      .findOneAndUpdate(
        { _id: userId },
        { $inc: { balance: value } },
        { returnDocument: 'after' }
      );

    const doc = updated?.value || updated;
    if (!doc) return NextResponse.json({ message: 'المستخدم غير موجود' }, { status: 404 });

    await db.collection('wallet_transactions').insertOne({
      userId,
      type: 'deposit',
      amount: value,
      balanceAfter: Number(doc.balance) || 0,
      description:
        payMethod === 'demo-fawry'
          ? 'شحن تجريبي عبر فوري (وهمي)'
          : payMethod === 'demo-card'
          ? 'شحن تجريبي بكارت تجريبي'
          : 'شحن تجريبي سريع',
      method: payMethod,
      demo: true,
      createdAt: new Date(),
    });

    return NextResponse.json({
      message: 'تم شحن المحفظة (تجريبي — لم يتم خصم أي مبلغ حقيقي)',
      balance: Number(doc.balance) || 0,
      demo: true,
    });
  } catch (err) {
    console.error('❌ wallet deposit:', err.message);
    return NextResponse.json({ message: 'فشل الشحن' }, { status: 500 });
  }
}
