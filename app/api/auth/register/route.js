import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db.js';
import User from '@/models/User.js';
import { signToken } from '@/middleware/auth.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: 'name, email and password are required' },
      { status: 400 }
    );
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: 'password must be at least 6 characters' },
      { status: 400 }
    );
  }

  await connectDB();

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
  }

  const user = await User.create({ name, email, password });
  const token = signToken({ sub: user.id, email: user.email });

  const response = NextResponse.json(
    { user: user.toSafeJSON(), token },
    { status: 201 }
  );
  response.cookies.set('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
