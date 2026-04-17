import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/middleware/auth.js';
import { connectDB } from '@/lib/db.js';
import User from '@/models/User.js';
import LogoutButton from './logout-button.js';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const token = cookies().get('token')?.value;
  const decoded = token ? verifyToken(token) : null;

  if (!decoded?.sub) {
    redirect('/login');
  }

  await connectDB();
  const user = await User.findByPk(decoded.sub);

  if (!user) {
    redirect('/login');
  }

  const safe = user.toSafeJSON();

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-12">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-slate-500">Protected route — JWT verified server-side.</p>
        </div>
        <LogoutButton />
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold">Welcome, {safe.name}</h2>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <Row label="User ID" value={safe.id} />
          <Row label="Email" value={safe.email} />
          <Row label="Joined" value={new Date(safe.created_at).toLocaleString()} />
        </dl>
      </section>
    </main>
  );
}

function Row({ label, value }) {
  return (
    <div className="rounded-md bg-slate-50 px-3 py-2">
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-800">{String(value)}</dd>
    </div>
  );
}
