import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

// يقرأ كوكي الجلسة ويرجّع بيانات المستخدم أو null
export async function getSession(request) {
  const token = request?.cookies?.get('token')?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return typeof payload === 'object' ? payload : null;
  } catch {
    return null;
  }
}

export function unauthorized(message = 'غير مصرح') {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbidden(message = 'مش مسموح') {
  return NextResponse.json({ error: message }, { status: 403 });
}

// يرجع { session } لو المستخدم أدمن، أو { response } بالرفض
export async function requireAdmin(request) {
  const session = await getSession(request);
  if (!session) return { response: unauthorized() };
  if (session.role !== 'admin') return { response: forbidden() };
  return { session };
}
