import CategoryIcon from '../shared/CategoryIcon.jsx';
import { CATEGORIES, CATEGORY_META } from '../../data/menuData.js';

export default function CategoryFilter({ active, onChange }) {
  const items = ['All', ...CATEGORIES];

  return (
    <div className="sticky top-[64px] z-20 border-b border-[var(--color-cream-line)] bg-[var(--color-cream)]/90 backdrop-blur sm:top-[73px]">
      <div className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3 sm:px-8">
        {items.map((cat) => {
          const isActive = active === cat;
          return (
            <button
              key={cat}
              onClick={() => onChange(cat)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-[var(--font-body)] text-sm font-medium transition-colors ${
                isActive
                  ? 'border-[var(--color-rust-600)] bg-[var(--color-rust-600)] text-white shadow-[0_6px_16px_-10px_rgba(138,58,34,0.8)]'
                  : 'border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] text-[var(--color-espresso-700)] hover:border-[var(--color-amber-400)]'
              }`}
              title={CATEGORY_META[cat]?.note}
            >
              {cat !== 'All' && <CategoryIcon category={cat} size={16} />}
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
