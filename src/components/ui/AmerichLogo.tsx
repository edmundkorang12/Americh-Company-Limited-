interface AmerichLogoProps {
  tone?: 'dark' | 'light';
}

export function AmerichLogo({ tone = 'dark' }: AmerichLogoProps) {
  const primary = tone === 'light' ? 'text-white' : 'text-[#102B46]';
  const stroke = tone === 'light' ? '#C5A15A' : '#102B46';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${primary}`}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="28" height="28" stroke="#C5A15A" strokeWidth="1.5" />
        <path
          d="M16 7L24 24H20.6L16 13.8L11.4 24H8L16 7Z"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="12.5" y1="20" x2="19.5" y2="20" stroke="#C5A15A" strokeWidth="1.6" />
      </svg>
      <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight leading-none whitespace-nowrap">
        Americh Estates
      </span>
    </span>
  );
}
