import { NextResponse } from 'next/server';
import { requireAuth } from '@/middleware/auth.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const GET = requireAuth(async (_req, { user }) => {
  return NextResponse.json({ user: user.toSafeJSON() });
});
