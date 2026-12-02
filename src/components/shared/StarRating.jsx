function Star({ filled, half, size, onClick, onMouseEnter, interactive }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={interactive ? 'cursor-pointer transition-transform hover:scale-110' : ''}
      role="presentation"
    >
      <path
        d="M12 2.5l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17.1l-6.1 3.6 1.5-6.7-5.1-4.6 6.8-.7L12 2.5z"
        fill={filled ? 'var(--color-amber-500)' : 'none'}
        stroke={filled ? 'var(--color-amber-500)' : 'var(--color-espresso-300)'}
        strokeWidth="1.3"
      />
    </svg>
  );
}

export default function StarRating({
  value = 0,
  onChange,
  size = 18,
  hoverable = false,
}) {
  const interactive = typeof onChange === 'function';

  return (
    <div className="inline-flex items-center gap-0.5" role={interactive ? 'radiogroup' : 'img'} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          filled={n <= value}
          interactive={interactive}
          onClick={interactive ? () => onChange(n) : undefined}
        />
      ))}
    </div>
  );
}
