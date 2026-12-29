// رجوع جوجل: تبديل الكود بـ token، إنشاء/ربط المستخدم، وتسجيل الدخول
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import clientPromise from '../../../../../../lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const savedState = req.cookies.get('g_state')?.value;

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  const fail = (reason) =>
    NextResponse.redirect(`${url.origin}/Login?google=${encodeURIComponent(reason)}`);

  if (!clientId || !clientSecret) return fail('not_configured');
  if (!code) return fail('no_code');
  if (!state || !savedState || state !== savedState) return fail('bad_state');

  const redirectUri = `${process.env.NEXT_PUBLIC_SITE_URL || url.origin}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) return fail('token_failed');
    const tokens = await tokenRes.json();

    const infoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!infoRes.ok) return fail('profile_failed');
    const profile = await infoRes.json();

    if (!profile?.email) return fail('no_email');

    const client = await clientPromise;
    const db = client.db();
    const users = db.collection('users');

    let user = await users.findOne({ email: profile.email });
    if (!user) {
      const doc = {
        name: profile.name || profile.email.split('@')[0],
        email: profile.email,
        image: profile.picture || '',
        provider: 'google',
        role: 'student',
        phone: '',
        balance: 0,
        createdAt: new Date(),
        loginCount: 1,
        lastLogin: new Date(),
      };
      const inserted = await users.insertOne(doc);
      user = { ...doc, _id: inserted.insertedId };
    } else {
      await users.updateOne(
        { _id: user._id },
        { $set: { lastLogin: new Date(), image: user.image || profile.picture || '' }, $inc: { loginCount: 1 } }
      );
    }

    const token = jwt.sign(
      {
        userId: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role || 'student',
        lastLogin: new Date().toISOString(),
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const res = NextResponse.redirect(`${url.origin}/`);
    res.cookies.set('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    res.cookies.delete('g_state');
    return res;
  } catch (err) {
    console.error('❌ google callback:', err.message);
    return fail('error');
  }
}
