import jwt from 'jsonwebtoken';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db.js';
import User from '@/models/User.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be set in production');
}

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET || 'dev-secret-change-me', {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET || 'dev-secret-change-me');
  } catch {
    return null;
  }
}

function extractToken(req) {
  const header = req.headers.get('authorization') || '';
  if (header.toLowerCase().startsWith('bearer ')) {
    return header.slice(7).trim();
  }
  const cookie = req.cookies?.get?.('token');
  return cookie?.value || null;
}

/**
 * Wraps an API route handler and injects `user` when a valid JWT is present.
 * Responds with 401 otherwise.
 */
export function requireAuth(handler) {
  return async (req, ctx) => {
    const token = extractToken(req);
    if (!token) {
      return NextResponse.json({ error: 'Missing auth token' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded?.sub) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }

    await connectDB();
    const user = await User.findByPk(decoded.sub);
    if (!user) {
      return NextResponse.json({ error: 'User no longer exists' }, { status: 401 });
    }

    return handler(req, { ...ctx, user });
  };
}

export async function getUserFromRequest(req) {
  const token = extractToken(req);
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded?.sub) return null;
  await connectDB();
  return User.findByPk(decoded.sub);
}
