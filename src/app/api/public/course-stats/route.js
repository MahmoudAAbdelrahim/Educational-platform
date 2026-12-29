// عدد المشتركين لكل كورس — بيانات مجهولة الهوية (courseId فقط) للصفحات العامة
import { NextResponse } from 'next/server';
import clientPromise from '../../../../../lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db();
    const purchases = await db
      .collection('purchases')
      .find({}, { projection: { courseId: 1, _id: 0 } })
      .toArray();
    return NextResponse.json(purchases);
  } catch (err) {
    console.error('❌ course-stats error:', err.message);
    return NextResponse.json([]);
  }
}
