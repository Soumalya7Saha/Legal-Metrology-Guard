export function NationalEmblem({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="State Emblem of India"
    >
      {/* Pedestal & Ashoka Chakra */}
      <rect x="16" y="48" width="32" height="5" rx="1.5" fill="currentColor" />
      <rect x="12" y="54" width="40" height="3.5" rx="1" fill="currentColor" />
      <rect x="18" y="38" width="28" height="9" rx="1.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="32" cy="42.5" r="3.4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="32" cy="42.5" r="0.9" fill="currentColor" />
      {/* Three visible Lions (stylized institutional crest) */}
      <path
        d="M24 37V22C24 18.5 26 16 28 15C28 11.5 29.8 9 32 9C34.2 9 36 11.5 36 15C38 16 40 18.5 40 22V37"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 22C20.5 22 18 24.5 18 28V37"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M40 22C43.5 22 46 24.5 46 28V37"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="14" r="2.2" fill="currentColor" />
      <circle cx="22" cy="25.5" r="1.7" fill="currentColor" />
      <circle cx="42" cy="25.5" r="1.7" fill="currentColor" />
    </svg>
  );
}
