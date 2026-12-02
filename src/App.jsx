import { useState } from 'react';
import { ReviewsProvider } from './context/ReviewsContext.jsx';
import Header from './components/customer/Header.jsx';
import CategoryFilter from './components/customer/CategoryFilter.jsx';
import MenuGrid from './components/customer/MenuGrid.jsx';
import ItemDetailModal from './components/customer/ItemDetailModal.jsx';
import ReviewsStatus from './components/shared/ReviewsStatus.jsx';

export default function App() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [openItem, setOpenItem] = useState(null);

  return (
    <ReviewsProvider>
      <div className="min-h-screen bg-[var(--color-cream)]">
        <ReviewsStatus />
        <Header />
        <CategoryFilter active={activeCategory} onChange={setActiveCategory} />
        <MenuGrid activeCategory={activeCategory} onOpenItem={setOpenItem} />
        <footer className="mt-8 border-t border-[var(--color-cream-line)] bg-[var(--color-cream-soft)]/70 py-10 text-center">
          <p className="font-[var(--font-display)] text-lg italic text-[var(--color-espresso-900)]">
            Cafelino
          </p>
          <p className="mt-2 font-[var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[var(--color-espresso-300)]">
            Handcrafted coffee · Baked with care
          </p>
        </footer>
        {openItem && <ItemDetailModal item={openItem} onClose={() => setOpenItem(null)} />}
      </div>
    </ReviewsProvider>
  );
}
