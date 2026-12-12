/** The "K" mark: a sunset-gradient monogram. Decorative; the link around it carries the name. */
export default function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="k-mark" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FFA24D" />
          <stop offset="0.55" stopColor="#FF6FA8" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      <path d="M8 6h9v15.5L31 6h11L26.5 23 43 42H31.5L17 25.5V42H8z" fill="url(#k-mark)" />
      <path d="M8 42 22 30" stroke="#FFD2B4" strokeOpacity="0.5" strokeWidth="1.2" />
    </svg>
  );
}
