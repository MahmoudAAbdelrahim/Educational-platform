// فوري — محاكاة تجريبية بالكامل: مرجع وهمي، مفيش أي اتصال بفوري
import clientPromise from '../../../../../../lib/mongodb';
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getSession, unauthorized } from '../../../../../../lib/auth';

export async function POST(req) {
  const session = await getSession(req);
  if (!session) return unauthorized('لازم تسجل دخول الأول');

  try {
    const { amount } = await req.json();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || value > 5000) {
      return NextResponse.json({ message: 'المبلغ غير صحيح (من 1 لـ 5000 جنيه)' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const reference = 'FWRY-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    const doc = {
      userId: new ObjectId(session.userId),
      reference,
      amount: value,
      status: 'pending',
      demo: true,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    };
    await db.collection('fawry_demo_requests').insertOne(doc);

    return NextResponse.json({
      reference,
      amount: value,
      message: 'ده رقم مرجع تجريبي — مفيش أي دفع حقيقي',
      demo: true,
    });
  } catch (err) {
    console.error('❌ fawry create:', err.message);
    return NextResponse.json({ message: 'فشل إنشاء طلب الدفع' }, { status: 500 });
  }
}
