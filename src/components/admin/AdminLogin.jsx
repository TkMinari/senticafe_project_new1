import { useState } from 'react';
import CafelinoMark from '../shared/CafelinoMark.jsx';

export default function AdminLogin({ onSuccess, initialError = '' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Could not sign in.');
      }
      onSuccess();
    } catch (loginError) {
      setError(loginError.message || 'Could not sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="paper-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--color-espresso-950)] px-5 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[var(--color-rust-600)]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-[var(--color-amber-500)]/10 blur-3xl" />

      <div className="animate-[var(--animate-rise)] relative w-full max-w-md">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/10 bg-gradient-to-br from-[var(--color-espresso-700)] to-[var(--color-espresso-900)] shadow-[0_16px_50px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/5">
            <CafelinoMark size={70} color="var(--color-cream)" />
          </div>
          <p className="font-[var(--font-display)] text-4xl italic tracking-tight text-[var(--color-cream)]">
            Cafelino
          </p>
          <p className="mt-2 font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-amber-400)]">
            Manager dashboard
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-[var(--color-espresso-900)]/90 p-6 shadow-[0_28px_90px_-32px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-8"
        >
          <div className="mb-6">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--color-olive-500)]/25 bg-[var(--color-olive-500)]/10 px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-olive-500)] shadow-[0_0_10px_var(--color-olive-500)]" />
              <span className="font-[var(--font-mono)] text-[9px] uppercase tracking-[0.14em] text-[var(--color-cream)]/75">
                Secure staff access
              </span>
            </div>
            <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--color-cream)]">
              Manager sign in
            </h1>
            <p className="mt-1.5 text-sm text-[var(--color-espresso-300)]">
              Sign in to manage your café feedback.
            </p>
          </div>

          <div className="mb-4">
            <label htmlFor="manager-email" className="mb-2 block font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-espresso-300)]">
              Email address
            </label>
            <input
              id="manager-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 w-full rounded-xl border border-[var(--color-espresso-700)] bg-[var(--color-espresso-950)]/80 px-4 text-sm text-[var(--color-cream)] outline-none transition-all placeholder:text-[var(--color-espresso-500)] focus:border-[var(--color-amber-500)] focus:ring-4 focus:ring-[var(--color-amber-500)]/10"
            />
          </div>
          <div className="mb-5">
            <label htmlFor="manager-password" className="mb-2 block font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-espresso-300)]">
              Password
            </label>
            <input
              id="manager-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full rounded-xl border border-[var(--color-espresso-700)] bg-[var(--color-espresso-950)]/80 px-4 text-sm text-[var(--color-cream)] outline-none transition-all placeholder:text-[var(--color-espresso-500)] focus:border-[var(--color-amber-500)] focus:ring-4 focus:ring-[var(--color-amber-500)]/10"
            />
          </div>

          {error && (
            <p role="alert" className="mb-4 rounded-lg border border-[var(--color-rust-500)]/30 bg-[var(--color-rust-500)]/10 px-3 py-2.5 text-sm text-[var(--color-rust-100)]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-amber-500)] font-[var(--font-body)] text-sm font-bold text-[var(--color-espresso-950)] shadow-[0_10px_24px_-14px_rgba(214,165,74,0.9)] transition-all hover:-translate-y-0.5 hover:bg-[var(--color-amber-400)] hover:shadow-[0_14px_30px_-14px_rgba(214,165,74,0.9)] focus-visible:outline-[var(--color-amber-300)]"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
          </button>
        </form>
      </div>
    </div>
  );
}
