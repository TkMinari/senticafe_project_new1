// Hand-drawn-style line icons, one per menu category — keeps the menu
// visually consistent without depending on external photography.

const common = {
  fill: 'none',
  strokeWidth: 1.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function CoffeeCup(props) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
      <path d="M10 18h22v13a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8V18z" {...common} stroke="currentColor" />
      <path d="M32 21h3a4.5 4.5 0 0 1 0 9h-3" {...common} stroke="currentColor" />
      <path d="M15 18c-1-3 1-4 0-7M21 18c-1-3 1-4 0-7M27 18c-1-3 1-4 0-7" {...common} stroke="currentColor" />
    </svg>
  );
}

function ColdGlass(props) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
      <path d="M14 12h20l-2.5 24a3 3 0 0 1-3 2.7h-9a3 3 0 0 1-3-2.7L14 12z" {...common} stroke="currentColor" />
      <path d="M14 12h20" {...common} stroke="currentColor" />
      <path d="M17 19l14 0M18 26l12 0" {...common} stroke="currentColor" opacity="0.6" />
      <path d="M24 12v-4M20 8h8" {...common} stroke="currentColor" />
    </svg>
  );
}

function FrappeBlend(props) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
      <path d="M16 14h16l-2 6h-12l-2-6z" {...common} stroke="currentColor" />
      <path d="M18 20l1.5 16a3 3 0 0 0 3 2.7h3a3 3 0 0 0 3-2.7L30 20" {...common} stroke="currentColor" />
      <path d="M22 8c0 2-2 2-2 4M27 8c0 2-2 2-2 4" {...common} stroke="currentColor" />
      <circle cx="24" cy="26" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FoodPlate(props) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
      <circle cx="24" cy="24" r="14" {...common} stroke="currentColor" />
      <circle cx="24" cy="24" r="8.5" {...common} stroke="currentColor" opacity="0.6" />
    </svg>
  );
}

function KakaninSteam(props) {
  return (
    <svg viewBox="0 0 48 48" {...props}>
      <path d="M12 22a12 12 0 0 1 24 0v9a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3v-9z" {...common} stroke="currentColor" />
      <path d="M17 22c2-2 2-4 0-6M24 22c2-2 2-4 0-6M31 22c2-2 2-4 0-6" {...common} stroke="currentColor" opacity="0.7" />
    </svg>
  );
}

const ICONS = {
  Coffee: CoffeeCup,
  'The Classics': CoffeeCup,
  'Cold Drinks': ColdGlass,
  Frappes: FrappeBlend,
  'The Signatures': FrappeBlend,
  Food: FoodPlate,
  'The Premium': KakaninSteam,
  Kakanin: KakaninSteam,
};

export default function CategoryIcon({ category, className = '', size = 24 }) {
  const Icon = ICONS[category] || CoffeeCup;
  return <Icon className={className} width={size} height={size} />;
}
