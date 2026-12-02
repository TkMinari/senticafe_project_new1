export default function SectionIntro({ eyebrow, title, description, aside }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-[var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-amber-600)]">
          {eyebrow}
        </p>
        <h1 className="mt-1 font-[var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--color-espresso-900)] sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-espresso-500)]">
          {description}
        </p>
      </div>
      {aside}
    </div>
  );
}
