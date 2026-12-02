import { CATEGORIES, CATEGORY_META, MENU_ITEMS } from '../../data/menuData.js';
import MenuItemCard from './MenuItemCard.jsx';

export default function MenuGrid({ activeCategory, onOpenItem }) {
  const categoriesToShow = activeCategory === 'All' ? CATEGORIES : [activeCategory];

  return (
    <main className="mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8">
      {activeCategory === 'All' && (
        <div className="mb-8 flex items-end justify-between border-b border-[var(--color-cream-line)] pb-5">
          <div>
            <p className="mb-2 font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-rust-600)]">
              Our coffee menu
            </p>
            <h2 className="font-[var(--font-display)] text-3xl font-medium leading-tight text-[var(--color-espresso-900)] sm:text-4xl">
              Made for slow moments
            </h2>
          </div>
          <p className="hidden max-w-xs text-right text-sm leading-relaxed text-[var(--color-espresso-500)] md:block">
            Thoughtfully brewed, beautifully paired, and always served fresh.
          </p>
        </div>
      )}
      {categoriesToShow.map((cat) => {
        const items = MENU_ITEMS.filter((i) => i.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} className="mb-10">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-[var(--font-display)] text-xl font-medium text-[var(--color-espresso-900)]">
                {cat}
              </h2>
              <span className="font-[var(--font-mono)] text-[11px] uppercase tracking-wide text-[var(--color-espresso-300)]">
                {CATEGORY_META[cat]?.note}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <MenuItemCard key={item.id} item={item} onOpen={onOpenItem} />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
