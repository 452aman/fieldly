/** Fieldly mark: a pulse line crossing a visit pin. */
export default function Logo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs><linearGradient id="flg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse"><stop stopColor="#191970" /><stop offset=".5" stopColor="#0f9d8a" /><stop offset="1" stopColor="#2dd4bf" /></linearGradient></defs>
      <rect width="32" height="32" rx="10" fill="url(#flg)" />
      <path d="M16 6.8c-3.3 0-5.8 2.5-5.8 5.6 0 3.9 5.8 9.1 5.8 9.1s5.8-5.2 5.8-9.1c0-3.1-2.5-5.6-5.8-5.6Z" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="16" cy="12.3" r="1.9" fill="#fff" />
      <path d="M5.5 24.5h5l2-3 3 5 2.4-4 1.3 2h6.3" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
