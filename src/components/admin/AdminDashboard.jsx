import { lazy, Suspense, useState } from 'react';
import AllReviewsTab from './AllReviewsTab.jsx';
import MenuPerformanceTab from './MenuPerformanceTab.jsx';
import CafelinoMark from '../shared/CafelinoMark.jsx';

const OverviewTab = lazy(() => import('./OverviewTab.jsx'));

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'reviews', label: 'All Reviews' },
  { id: 'performance', label: 'Menu Performance' },
];

export default function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState('overview');
  const [weekFilter, setWeekFilter] = useState(null);
  const [logoutError, setLogoutError] = useState('');

  function showWeekReviews(week) {
    setWeekFilter({
      start: week.start,
      end: week.end,
      rangeLabel: week.rangeLabel,
    });
    setTab('reviews');
  }

  async function handleLogout() {
    try {
      await onLogout();
      setLogoutError('');
    } catch (error) {
      setLogoutError(error.message || 'Could not log out. Please try again.');
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_10%_0%,rgba(211,165,74,0.13),transparent_24rem),radial-gradient(circle_at_90%_12%,rgba(161,71,43,0.07),transparent_22rem),var(--color-cream)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-cream-line)] bg-[var(--color-cream-soft)]/95 text-[var(--color-espresso-900)] shadow-[0_8px_24px_-20px_rgba(43,27,18,0.5)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <CafelinoMark size={42} color="var(--color-espresso-900)" />
            <div className="flex items-baseline gap-2">
              <span className="font-[var(--font-display)] text-2xl italic tracking-tight">Cafelino</span>
              <span className="hidden font-[var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-rust-600)] sm:inline">
                Manager
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-[var(--color-cream-line)] bg-white/60 px-3 py-1.5 font-[var(--font-mono)] text-[10px] uppercase tracking-wide text-[var(--color-espresso-500)] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-olive-500)]" />
              Shared reviews
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-[var(--color-cream-line)] bg-white/60 px-3.5 py-2 font-[var(--font-mono)] text-[10px] font-medium uppercase tracking-wide text-[var(--color-espresso-700)] transition-colors hover:border-[var(--color-rust-500)] hover:text-[var(--color-rust-600)]"
            >
              Log out
            </button>
          </div>
        </div>
        <nav className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3 sm:gap-2 sm:px-6 lg:px-8" aria-label="Manager dashboard">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                type="button"
                key={t.id}
                onClick={() => setTab(t.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative shrink-0 rounded-lg px-3 py-2 font-[var(--font-body)] text-xs font-medium transition-all sm:px-4 sm:text-sm ${
                  active
                    ? 'bg-[var(--color-rust-600)] text-white shadow-[0_6px_16px_-10px_rgba(138,58,34,0.8)]'
                    : 'text-[var(--color-espresso-500)] hover:bg-white/60 hover:text-[var(--color-rust-600)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      {logoutError && (
        <p role="alert" className="mx-auto mt-4 max-w-7xl px-4 text-sm text-[var(--color-rust-600)] sm:px-6 lg:px-8">
          {logoutError}
        </p>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {tab === 'overview' && (
          <Suspense
            fallback={
              <div role="status" className="py-12 text-center text-sm text-[var(--color-espresso-500)]">
                Loading overview…
              </div>
            }
          >
            <OverviewTab onSelectWeek={showWeekReviews} />
          </Suspense>
        )}
        {tab === 'reviews' && <AllReviewsTab weekFilter={weekFilter} onClearWeek={() => setWeekFilter(null)} />}
        {tab === 'performance' && <MenuPerformanceTab />}
      </main>
    </div>
  );
}
