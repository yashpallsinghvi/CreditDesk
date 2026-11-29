export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#0E5C73" />
        <path d="M9 21.5V10.5h5.2a5.5 5.5 0 0 1 0 11H9z" fill="none" stroke="#fff" strokeWidth="2.4" />
        <path d="M18.5 19l2.5 2.5 4-5" fill="none" stroke="#7fd1e3" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="font-heading text-lg font-bold tracking-tight text-navy">CreditDesk</span>
    </span>
  );
}
