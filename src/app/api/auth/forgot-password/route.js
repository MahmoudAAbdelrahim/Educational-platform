// طلب استعادة كلمة المرور
import clientPromise from '../../../../../lib/mongodb';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

const GENERIC = 'لو البريد ده مسجل عندنا، هيوصلك لينك لإعادة تعيين كلمة المرور.';

export async function POST(req) {
  try {
    const { email } = await req.json();
    if (!email || typeof email !== 'string') {
      return NextResponse.json({ message: 'اكتب البريد الإلكتروني' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();
    const user = await db.collection('users').findOne({ email: email.trim().toLowerCase() });

    if (user) {
      const token = crypto.randomUUID().replace(/-/g, '');
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

      await db.collection('password_resets').insertOne({
        userId: user._id,
        tokenHash,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        used: false,
        createdAt: new Date(),
      });

      // مفيش مزوّد بريد مربوط لسه — اللينك بيتسجل في اللوج لحد ما نربط واحد
      console.log('🔐 reset link:', `/reset-password?token=${token}`);
    }

    // نفس الرد دايماً عشان مانكشفش مين مسجل ومين لا
    return NextResponse.json({ message: GENERIC });
  } catch (err) {
    console.error('❌ forgot-password:', err.message);
    return NextResponse.json({ message: 'حصل خطأ، جرّب تاني' }, { status: 500 });
  }
}
