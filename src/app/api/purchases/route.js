// src/app/api/purchases/route.js
import clientPromise from '../../../../lib/mongodb';
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getSession, unauthorized } from '../../../../lib/auth';

// ✅ POST: شراء كورس (السعر من الداتابيز مش من العميل + خصم من المحفظة + منع التكرار)
export async function POST(req) {
  try {
    const session = await getSession(req);
    if (!session) return unauthorized('لازم تسجل دخول الأول');

    const body = await req.json();
    const { courseId } = body;

    if (!courseId) {
      return NextResponse.json({ message: 'courseId مطلوب' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db();

    let userObjectId;
    let courseObjectId;
    try {
      userObjectId = new ObjectId(session.userId);
      courseObjectId = new ObjectId(courseId);
    } catch {
      return NextResponse.json({ message: 'بيانات غير صحيحة' }, { status: 400 });
    }

    const course = await db.collection('courses').findOne({ _id: courseObjectId });
    if (!course) {
      return NextResponse.json({ message: 'الكورس غير موجود' }, { status: 404 });
    }

    const price = Number(course.price) || 0;

    // منع شراء نفس الكورس مرتين
    const already = await db.collection('purchases').findOne({
      userId: userObjectId,
      courseId: courseObjectId,
    });
    if (already) {
      return NextResponse.json({ message: 'انت شاري الكورس ده بالفعل' }, { status: 409 });
    }

    const user = await db.collection('users').findOne({ _id: userObjectId });
    if (!user) {
      return NextResponse.json({ message: 'المستخدم غير موجود' }, { status: 404 });
    }

    const balance = Number(user.balance) || 0;
    if (balance < price) {
      return NextResponse.json(
        { message: 'الرصيد غير كافي', balance, required: price },
        { status: 400 }
      );
    }

    // خصم مشروط: لو الرصيد اتغير في نفس اللحظة العملية تفشل بدل ما يبقى بالسالب
    const deducted = await db.collection('users').updateOne(
      { _id: userObjectId, balance: { $gte: price } },
      { $inc: { balance: -price } }
    );
    if (deducted.modifiedCount !== 1) {
      return NextResponse.json({ message: 'الرصيد غير كافي' }, { status: 400 });
    }

    const purchase = {
      userId: userObjectId,
      courseId: courseObjectId,
      price,
      createdAt: new Date(),
    };
    const inserted = await db.collection('purchases').insertOne(purchase);

    await db.collection('wallet_transactions').insertOne({
      userId: userObjectId,
      type: 'purchase',
      amount: -price,
      balanceAfter: balance - price,
      description: `شراء كورس: ${course.title}`,
      courseId: courseObjectId,
      purchaseId: inserted.insertedId,
      createdAt: new Date(),
    });

    return NextResponse.json(
      { message: 'تمت عملية الشراء بنجاح', balance: balance - price },
      { status: 200 }
    );
  } catch (err) {
    console.error('❌ Error in POST /api/purchases:', err.message);
    return NextResponse.json({ message: 'حدث خطأ في عملية الشراء' }, { status: 500 });
  }
}

// ✅ PUT: هل المستخدم شاري الكورس؟
export async function PUT(req) {
  try {
    const session = await getSession(req);
    const { userId, courseId } = await req.json();
    const effectiveUserId = session?.userId || userId;

    if (!effectiveUserId || !courseId) {
      return NextResponse.json({ exists: false }, { status: 200 });
    }

    const client = await clientPromise;
    const db = client.db();

    const exists = await db.collection('purchases').findOne({
      userId: new ObjectId(effectiveUserId),
      courseId: new ObjectId(courseId),
    });

    return NextResponse.json({ exists: !!exists }, { status: 200 });
  } catch (err) {
    console.error('❌ Error in PUT /api/purchases:', err.message);
    return NextResponse.json({ message: 'فشل التحقق' }, { status: 500 });
  }
}

// ✅ GET: كورسات مستخدم معين (المستخدم نفسه أو الأدمن)
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const session = await getSession(req);
    const requested = searchParams.get('userId');

    if (!requested) {
      return NextResponse.json({ message: 'userId مطلوب' }, { status: 400 });
    }
    const isSelf = session && String(session.userId) === String(requested);
    const isAdmin = session && session.role === 'admin';
    if (!isSelf && !isAdmin) return unauthorized();

    const client = await clientPromise;
    const db = client.db();

    const purchases = await db
      .collection('purchases')
      .find({ userId: new ObjectId(requested) })
      .toArray();

    return NextResponse.json(purchases, { status: 200 });
  } catch (err) {
    console.error('❌ Error in GET /api/purchases:', err.message);
    return NextResponse.json({ message: 'فشل في جلب الكورسات المشترية' }, { status: 500 });
  }
}
