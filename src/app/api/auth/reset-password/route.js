// تعيين كلمة مرور جديدة باستخدام توكن الاستعادة
import clientPromise from '../../../../../lib/mongodb';
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return NextResponse.json({ message: 'البيانات ناقصة' }, { status: 400 });
    }
    if (String(password).length < 6) {
      return NextResponse.json({ message: 'كلمة المرور لازم 6 حروف على الأقل' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');

    const reset = await db.collection('password_resets').findOne({
      tokenHash,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!reset) {
      return NextResponse.json({ message: 'اللينك غير صالح أو انتهت صلاحيته' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);
    await db.collection('users').updateOne({ _id: reset.userId }, { $set: { password: hashed } });
    await db.collection('password_resets').updateOne({ _id: reset._id }, { $set: { used: true, usedAt: new Date() } });

    return NextResponse.json({ message: 'تم تغيير كلمة المرور، تقدر تسجل دخول دلوقتي' });
  } catch (err) {
    console.error('❌ reset-password:', err.message);
    return NextResponse.json({ message: 'حصل خطأ، جرّب تاني' }, { status: 500 });
  }
}
