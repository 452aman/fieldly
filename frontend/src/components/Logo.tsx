export default function Logo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#17120e" />
      <path d="M16 6.5v6M13 9.5h6" stroke="#fff" strokeWidth="1.9" strokeLinecap="round"/><path d="M5.5 19.5h5l2-4.2 3.4 8.2 2.6-5.3 1.4 1.3h6.1" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}
