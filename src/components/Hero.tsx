/** Decorative sunset, drawn inline so it costs nothing offline. */
export function Hero() {
  return (
    <div className="relative overflow-hidden border-b border-line">
      <svg viewBox="0 0 440 180" preserveAspectRatio="xMidYMax slice" className="block h-[150px] w-full" aria-hidden="true">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#140d0c" />
            <stop offset=".62" stopColor="#5b1a15" />
            <stop offset="1" stopColor="#a5361f" />
          </linearGradient>
          <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb26b" />
            <stop offset="1" stopColor="#e2452a" />
          </linearGradient>
        </defs>
        <rect width="440" height="180" fill="url(#sky)" />
        <circle cx="300" cy="122" r="34" fill="url(#sun)" />
        <path d="M0 122 L44 96 L77 110 L121 78 L165 107 L205 88 L253 114 L293 95 L341 118 L385 88 L440 110 V180 H0Z" fill="#6a2a22" opacity=".85" />
        <path d="M0 140 Q51 114 95 130 T190 123 Q235 109 279 130 T370 123 Q407 117 440 128 V180 H0Z" fill="#3b1814" />
        <path d="M0 156 Q66 140 132 153 T271 149 Q337 140 440 155 V180 H0Z" fill="#1d0e0c" />
        <rect y="166" width="440" height="14" fill="#121010" />
      </svg>
      <div className="absolute inset-x-0 bottom-3 mx-auto max-w-[440px] px-4 [text-shadow:0_1px_3px_rgb(0_0_0/0.75)]">
        <h1 className="font-display text-[32px] leading-none">RDR2 Walkthrough</h1>
        <p className="text-sm text-[#e9d6c8]">Adapts to your progress. Shows nothing you have not reached.</p>
      </div>
    </div>
  );
}
