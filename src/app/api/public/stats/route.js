// إحصائيات عامة للصفحة الرئيسية (بدون أي بيانات شخصية)
import { NextResponse } from 'next/server';
import clientPromise from '../../../../../lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();

    const [purchases, courses, users] = await Promise.all([
      db.collection('purchases').countDocuments(),
      db.collection('courses').countDocuments(),
      db.collection('users').find({}, { projection: { role: 1 } }).toArray(),
    ]);

    const teachers = users.filter((u) => u.role === 'teacher').length;
    const students = users.filter((u) => u.role !== 'teacher' && u.role !== 'admin').length;

    return NextResponse.json({
      graduates: purchases,
      courses,
      teachers,
      students,
      purchases,
    });
  } catch (err) {
    console.error('❌ stats error:', err.message);
    return NextResponse.json({ graduates: 0, courses: 0, teachers: 0, students: 0, purchases: 0 });
  }
}
