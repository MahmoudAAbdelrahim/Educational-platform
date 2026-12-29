// src/app/api/purchases/all/route.js
import { NextResponse } from 'next/server';
import clientPromise from '../../../../../lib/mongodb';
import { requireAdmin } from '../../../../../lib/auth';

export async function GET(request) {
  const { response } = await requireAdmin(request);
  if (response) return response;

  try {
    const client = await clientPromise;
    const db = client.db();
    const purchases = await db.collection('purchases').find().toArray();
    return NextResponse.json(purchases, { status: 200 });
  } catch (err) {
    console.error('❌ Error in GET /api/purchases/all:', err.message);
    return NextResponse.json({ message: 'فشل في جلب المشتريات' }, { status: 500 });
  }
}
