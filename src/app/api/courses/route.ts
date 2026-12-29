import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';
import { requireAdmin } from '../../../../lib/auth';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const instructorId = searchParams.get('instructorId');

  const client = await clientPromise;
  const db = client.db();

  const query = instructorId ? { teacherId: instructorId } : {};

  const courses = await db
    .collection('courses')
    .find(query)
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({ courses });
}

export async function POST(req: NextRequest) {
  const { response } = await requireAdmin(req);
  if (response) return response;

  try {
    const body = await req.json();

    if (!body.title || body.price === undefined || !body.description) {
      return NextResponse.json({ message: 'العنوان والسعر والوصف مطلوبين' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection('courses').insertOne({
      title: body.title,
      price: Number(body.price),
      description: body.description,
      image: body.image || '',
      public_id: body.public_id || '',
      teacherId: body.teacherId || '',
      category: body.category || 'General',
      level: body.level || '',
      duration: body.duration || '',
      createdAt: new Date(),
    });

    return NextResponse.json({ message: 'Course added', id: result.insertedId });
  } catch (error: any) {
    console.error('❌ Error in POST /api/courses:', error?.message);
    return NextResponse.json({ message: 'Failed to add course' }, { status: 500 });
  }
}
