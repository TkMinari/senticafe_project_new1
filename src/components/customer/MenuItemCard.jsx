import CategoryIcon from '../shared/CategoryIcon.jsx';
import CafelinoMark from '../shared/CafelinoMark.jsx';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80';

export default function MenuItemCard({ item, onOpen }) {
  const imageSrc = item.image || FALLBACK_IMAGE;

  return (
    <button
      onClick={() => onOpen(item)}
      className="animate-[var(--animate-rise)] group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-cream-line)] bg-[var(--color-cream-soft)] text-left shadow-[0_1px_0_rgba(43,27,18,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-amber-400)] hover:shadow-[0_18px_38px_-20px_rgba(43,27,18,0.5)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--color-cream-line)]">
        <img
          src={imageSrc}
          alt={item.name}
          onError={(event) => {
            event.currentTarget.src = FALLBACK_IMAGE;
            event.currentTarget.onerror = null;
          }}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.045]"
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-[var(--color-espresso-950)]/80 px-2.5 py-1 font-[var(--font-mono)] text-[9px] uppercase tracking-[0.12em] text-white backdrop-blur-sm">
          {item.category.replace('The ', '')}
        </span>
        <span className="absolute bottom-3 right-3 flex h-10 items-center gap-1 rounded-full border border-white/70 bg-[var(--color-cream-soft)]/95 pl-1 pr-3 shadow-[0_5px_18px_rgba(43,27,18,0.28)] backdrop-blur-sm">
          <CafelinoMark
            size={34}
            color="var(--color-espresso-900)"
          />
          <span className="font-[var(--font-body)] text-[10px] font-semibold tracking-[0.12em] text-[var(--color-espresso-900)]">
            cafelino
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-4">
        {item.hotPrice && item.icedPrice ? (
          <div className="mb-3 flex items-center gap-2 font-[var(--font-mono)]">
            <span className="rounded-md bg-[var(--color-cream)] px-2 py-1 text-[10px] text-[var(--color-espresso-500)]">
              HOT <strong className="ml-1 text-[var(--color-espresso-900)]">₱{item.hotPrice}</strong>
            </span>
            <span className="rounded-md bg-[var(--color-cream)] px-2 py-1 text-[10px] text-[var(--color-espresso-500)]">
              ICED <strong className="ml-1 text-[var(--color-espresso-900)]">₱{item.icedPrice}</strong>
            </span>
          </div>
        ) : (
          <span className="mb-3 w-fit rounded-md bg-[var(--color-amber-100)] px-2 py-1 font-[var(--font-mono)] text-xs font-semibold text-[var(--color-amber-600)]">
            ₱{item.price}
          </span>
        )}

        <h3 className="font-[var(--font-display)] text-xl font-medium leading-tight text-[var(--color-espresso-900)] transition-colors group-hover:text-[var(--color-amber-600)]">
          {item.name}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--color-espresso-500)]">
          {item.description}
        </p>

        <div className="mt-auto flex w-full items-center justify-between border-t border-dashed border-[var(--color-cream-line)] pt-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-espresso-900)] text-sm text-[var(--color-cream-soft)] transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </div>
      </div>
    </button>
  );
}
