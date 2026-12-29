// محفظة المستخدم: الرصيد + سجل الحركات
import clientPromise from '../../../../lib/mongodb';
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getSession, unauthorized } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const session = await getSession(req);
  if (!session) return unauthorized('لازم تسجل دخول الأول');

  try {
    const client = await clientPromise;
    const db = client.db();
    const userId = new ObjectId(session.userId);

    const user = await db.collection('users').findOne({ _id: userId });
    if (!user) return NextResponse.json({ message: 'المستخدم غير موجود' }, { status: 404 });

    const transactions = await db
      .collection('wallet_transactions')
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json({
      balance: Number(user.balance) || 0,
      transactions,
    });
  } catch (err) {
    console.error('❌ wallet GET:', err.message);
    return NextResponse.json({ message: 'فشل في جلب المحفظة' }, { status: 500 });
  }
}
