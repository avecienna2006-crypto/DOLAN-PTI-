import React from 'react';

interface MascotFrogProps {
  className?: string;
  sizeClass?: string;
}

export const MascotFrog: React.FC<MascotFrogProps> = ({
  className = '',
  sizeClass = 'w-52 h-52',
}) => {
  return (
    <svg
      viewBox="0 0 260 250"
      className={`${sizeClass} select-none drop-shadow-[0_14px_22px_rgba(14,116,144,0.3)] ${className}`}
      aria-label="Maskot Katak DOLAN PTI"
    >
      <defs>
        <linearGradient id="frogGreen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#bef264" />
          <stop offset="55%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#65a30d" />
        </linearGradient>
        <linearGradient id="hoodieBlue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="bookBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="eyeIris" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
      </defs>

      {/* Yellow Exclamation / Sparkle Rays on Upper-Right of Head */}
      <g fill="#fde047" stroke="#eab308" strokeWidth="2" strokeLinejoin="round">
        <polygon points="196,26 210,6 218,12" />
        <polygon points="208,38 232,26 236,35" />
        <polygon points="212,52 234,52 232,62" />
      </g>

      {/* Frog Eye Bumps */}
      <circle cx="88" cy="58" r="34" fill="url(#frogGreen)" stroke="#3f6212" strokeWidth="4" />
      <circle cx="176" cy="58" r="34" fill="url(#frogGreen)" stroke="#3f6212" strokeWidth="4" />

      {/* Head */}
      <ellipse cx="132" cy="96" rx="74" ry="52" fill="url(#frogGreen)" stroke="#3f6212" strokeWidth="4" />
      <ellipse cx="132" cy="84" rx="64" ry="38" fill="url(#frogGreen)" />

      {/* Glossy highlights on eye bumps */}
      <path d="M 66 38 A 22 22 0 0 1 88 30" fill="none" stroke="#f7fee7" strokeWidth="4" strokeLinecap="round" />
      <path d="M 154 38 A 22 22 0 0 1 176 30" fill="none" stroke="#f7fee7" strokeWidth="4" strokeLinecap="round" />

      {/* Big Expressive Eyes */}
      <circle cx="88" cy="60" r="23" fill="#ffffff" stroke="#3f6212" strokeWidth="3" />
      <circle cx="176" cy="60" r="23" fill="#ffffff" stroke="#3f6212" strokeWidth="3" />

      <circle cx="91" cy="60" r="16.5" fill="url(#eyeIris)" />
      <circle cx="173" cy="60" r="16.5" fill="url(#eyeIris)" />

      {/* Eye catchlights */}
      <circle cx="96" cy="52" r="6.5" fill="#ffffff" />
      <circle cx="85" cy="66" r="3" fill="#ffffff" />
      <circle cx="178" cy="52" r="6.5" fill="#ffffff" />
      <circle cx="167" cy="66" r="3" fill="#ffffff" />

      {/* Nostrils */}
      <circle cx="125" cy="84" r="2.5" fill="#365314" />
      <circle cx="139" cy="84" r="2.5" fill="#365314" />

      {/* Rosy Cheeks */}
      <ellipse cx="78" cy="108" rx="14" ry="8" fill="#fb7185" opacity="0.6" />
      <ellipse cx="186" cy="108" rx="14" ry="8" fill="#fb7185" opacity="0.6" />

      {/* Happy Open Mouth */}
      <path
        d="M 106 104 Q 132 138 158 104 Q 132 112 106 104 Z"
        fill="#be123c"
        stroke="#365314"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M 114 116 Q 132 130 150 116 Q 132 110 114 116 Z" fill="#fda4af" />

      {/* Blue Hoodie Body */}
      <path
        d="M 72 142 Q 132 130 192 142 L 204 205 Q 132 218 60 205 Z"
        fill="url(#hoodieBlue)"
        stroke="#1e40af"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path d="M 88 140 Q 132 156 176 140" fill="none" stroke="#1e40af" strokeWidth="4" strokeLinecap="round" />
      <line x1="115" y1="148" x2="115" y2="160" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="149" y1="148" x2="149" y2="160" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />

      {/* Blue & White Sneakers */}
      <g>
        <ellipse cx="74" cy="214" rx="28" ry="20" transform="rotate(-24 74 214)" fill="#3b82f6" stroke="#1e40af" strokeWidth="4" />
        <ellipse cx="70" cy="218" rx="20" ry="13" transform="rotate(-24 70 218)" fill="#ffffff" stroke="#93c5fd" strokeWidth="2.5" />
        <ellipse cx="190" cy="214" rx="28" ry="20" transform="rotate(24 190 214)" fill="#3b82f6" stroke="#1e40af" strokeWidth="4" />
        <ellipse cx="194" cy="218" rx="20" ry="13" transform="rotate(24 194 218)" fill="#ffffff" stroke="#93c5fd" strokeWidth="2.5" />
      </g>

      {/* Open Book held by Frog */}
      <g>
        <path
          d="M 74 152 Q 104 148 124 162 Q 146 148 186 152 L 182 164 Q 146 160 124 172 Q 104 160 78 164 Z"
          fill="#fef9c3"
          stroke="#1e40af"
          strokeWidth="3"
        />
        <path
          d="M 70 156 L 122 170 L 188 154 L 194 206 L 124 222 L 76 206 Z"
          fill="url(#bookBlue)"
          stroke="#1e40af"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M 116 169 L 128 169 L 130 220 L 118 220 Z" fill="#1d4ed8" stroke="#1e40af" strokeWidth="2.5" />
        <g transform="rotate(-11 156 184)">
          <text
            x="156"
            y="178"
            textAnchor="middle"
            fill="#ffffff"
            fontFamily="Fredoka, sans-serif"
            fontWeight="800"
            fontSize="12"
            letterSpacing="0.5"
          >
            DOLAN
          </text>
          <text
            x="156"
            y="194"
            textAnchor="middle"
            fill="#fde047"
            fontFamily="Fredoka, sans-serif"
            fontWeight="900"
            fontSize="18"
          >
            PTI
          </text>
          <path d="M 146 200 Q 156 197 166 200 L 166 206 Q 156 203 146 206 Z" fill="#fde047" />
        </g>
      </g>

      {/* Green Frog Hands */}
      <ellipse cx="73" cy="182" rx="13" ry="11" fill="url(#frogGreen)" stroke="#3f6212" strokeWidth="3.5" />
      <ellipse cx="189" cy="182" rx="13" ry="11" fill="url(#frogGreen)" stroke="#3f6212" strokeWidth="3.5" />
    </svg>
  );
};
