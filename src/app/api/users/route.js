// src/app/api/users/route.js
import { NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
import { getSession } from '../../../../lib/auth';

// الأعمدة المسموح ظهورها لأي زائر (بدون إيميل/تليفون/باسورد)
const PUBLIC_FIELDS = {
  password: 0, email: 0, phone: 0, loginHistory: 0, loginCount: 0, lastLogin: 0,
};

export async function GET(request) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const session = await getSession(request);

    if (session && session.role === 'admin') {
      // الأدمن: كل البيانات ما عدا الباسورد
      const users = await db.collection('users').find({}, { projection: { password: 0 } }).toArray();
      return NextResponse.json({ users });
    }

    // الزوار والمستخدمين العاديين: بيانات عامة فقط (للمدرسين مثلاً)
    const users = await db
      .collection('users')
      .find({}, { projection: PUBLIC_FIELDS })
      .toArray();

    return NextResponse.json({ users });
  } catch (err) {
    console.error('🔥 Error in GET /api/users:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
