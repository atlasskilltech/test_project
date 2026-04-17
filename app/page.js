import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 px-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Befree SaaS Starter
      </h1>
      <p className="max-w-xl text-lg text-slate-600">
        Phase 1: Next.js App Router, MySQL via Sequelize, bcrypt password
        hashing and JWT-based authentication.
      </p>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="rounded-md bg-brand px-5 py-2.5 font-medium text-white shadow hover:bg-brand-dark"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-md border border-slate-300 bg-white px-5 py-2.5 font-medium text-slate-700 shadow-sm hover:bg-slate-100"
        >
          Create account
        </Link>
      </div>
    </main>
  );
}
