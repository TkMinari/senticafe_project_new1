export default function CafelinoMark({ size = 48, color = 'currentColor', className = '' }) {
  return (
    <svg
      viewBox="0 0 220 220"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M48 198V78a62 62 0 0 1 124 0v12"
        stroke={color}
        strokeWidth="15"
        strokeLinecap="butt"
      />
      <path
        d="M172 124v74"
        stroke={color}
        strokeWidth="15"
        strokeLinecap="butt"
      />
      <path
        d="M172 97 190 87v20l-18 11z"
        fill={color}
      />
      <circle
        cx="110"
        cy="145"
        r="56"
        stroke={color}
        strokeWidth="15"
      />
      <path
        d="M52 148c22 19 43 19 62 0s39-19 60 0"
        fill="none"
        stroke={color}
        strokeWidth="15"
        strokeLinecap="butt"
      />
    </svg>
  );
}
