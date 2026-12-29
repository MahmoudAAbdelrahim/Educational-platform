// تأكيد دفع فوري الوهمي — بيحوّل المبلغ للمحفظة ويسجّل الحركة
import clientPromise from '../../../../../../lib/mongodb';
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getSession, unauthorized } from '../../../../../../lib/auth';

export async function POST(req) {
  const session = await getSession(req);
  if (!session) return unauthorized('لازم تسجل دخول الأول');

  try {
    const { reference } = await req.json();
    if (!reference) return NextResponse.json({ message: 'المرجع مطلوب' }, { status: 400 });

    const client = await clientPromise;
    const db = client.db();
    const userId = new ObjectId(session.userId);

    const request = await db.collection('fawry_demo_requests').findOne({ reference, userId });
    if (!request) return NextResponse.json({ message: 'المرجع غير موجود' }, { status: 404 });
    if (request.status === 'paid') {
      return NextResponse.json({ message: 'الطلب ده مدفوع بالفعل' }, { status: 409 });
    }

    const paid = await db.collection('fawry_demo_requests').updateOne(
      { _id: request._id, status: 'pending' },
      { $set: { status: 'paid', paidAt: new Date() } }
    );
    if (paid.modifiedCount !== 1) {
      return NextResponse.json({ message: 'الطلب مش قابل للدفع' }, { status: 409 });
    }

    const updated = await db
      .collection('users')
      .findOneAndUpdate({ _id: userId }, { $inc: { balance: request.amount } }, { returnDocument: 'after' });
    const doc = updated?.value || updated;

    await db.collection('wallet_transactions').insertOne({
      userId,
      type: 'deposit',
      amount: request.amount,
      balanceAfter: Number(doc?.balance) || 0,
      description: `شحن تجريبي عبر فوري (مرجع ${reference})`,
      method: 'demo-fawry',
      reference,
      demo: true,
      createdAt: new Date(),
    });

    return NextResponse.json({
      message: 'تم الدفع (تجريبي) وإضافة المبلغ للمحفظة',
      balance: Number(doc?.balance) || 0,
      demo: true,
    });
  } catch (err) {
    console.error('❌ fawry confirm:', err.message);
    return NextResponse.json({ message: 'فشل تأكيد الدفع' }, { status: 500 });
  }
}
