/** The signature moment: a lost tag and a found tag being tied together by an agent. */
export default function HeroThread() {
  return (
    <svg viewBox="0 0 560 470" className="h-auto w-full" role="img" aria-label="A lost phone report and a found phone report linked with a 92% match">
      <defs>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#14213D" floodOpacity=".18" />
        </filter>
      </defs>
      {/* Lost tag */}
      <g transform="translate(20 40) rotate(-6)" filter="url(#sh)">
        <path d="M24 0h172l24 24v196H0V24z" fill="#fff" />
        <rect x="0" y="18" width="220" height="0" />
        <path d="M24 0h172l24 24v6H0v-6z" fill="#F5A524" />
        <circle cx="110" cy="22" r="8" fill="#EEF1F4" />
        <text x="20" y="64" fontSize="13" fontWeight="700" fill="#C77F05">LOST · Library</text>
        <text x="20" y="92" fontSize="20" fontWeight="800" fill="#14213D" className="font-display">Samsung phone,</text>
        <text x="20" y="116" fontSize="20" fontWeight="800" fill="#14213D" className="font-display">blue cover</text>
        <text x="20" y="146" fontSize="13" fill="#3B4A6B">“cat sticker, cracked</text>
        <text x="20" y="164" fontSize="13" fill="#3B4A6B">corner, left at a desk”</text>
        <text x="20" y="198" fontSize="12" fill="#6B7894">Yesterday, 4:10 pm</text>
      </g>
      {/* Found tag */}
      <g transform="translate(320 200) rotate(5)" filter="url(#sh)">
        <path d="M24 0h172l24 24v196H0V24z" fill="#fff" />
        <path d="M24 0h172l24 24v6H0v-6z" fill="#0E9F6E" />
        <circle cx="110" cy="22" r="8" fill="#EEF1F4" />
        <text x="20" y="64" fontSize="13" fontWeight="700" fill="#08704D">FOUND · Library, 2F</text>
        <rect x="20" y="78" width="74" height="74" rx="10" fill="#E1E6EC" />
        <rect x="40" y="88" width="34" height="56" rx="6" fill="#14213D" />
        <rect x="36" y="85" width="42" height="62" rx="8" fill="none" stroke="#2E5BFF" strokeWidth="4" />
        <path d="M42 92l8 -4" stroke="#EEF1F4" strokeWidth="2" />
        <text x="104" y="100" fontSize="13" fill="#3B4A6B">Black phone</text>
        <text x="104" y="118" fontSize="13" fill="#3B4A6B">blue silicone</text>
        <text x="104" y="136" fontSize="13" fill="#3B4A6B">case, sticker</text>
        <text x="20" y="198" fontSize="12" fill="#6B7894">Today, 9:30 am</text>
      </g>
      {/* Thread */}
      <path className="thread-draw" d="M132 50 C 190 -6, 330 8, 336 120 S 432 170, 428 231" stroke="#14213D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <g className="knot-pop">
        <rect x="272" y="104" width="128" height="56" rx="28" fill="#14213D" />
        <text x="336" y="129" textAnchor="middle" fontSize="22" fontWeight="800" fill="#F5A524" className="font-display">92%</text>
        <text x="336" y="148" textAnchor="middle" fontSize="11" fill="#EEF1F4">same phone</text>
      </g>
    </svg>
  );
}
