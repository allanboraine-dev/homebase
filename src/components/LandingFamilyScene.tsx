export function LandingFamilyScene() {
  return (
    <svg
      className="landing-family-scene mx-auto"
      viewBox="0 0 360 176"
      role="img"
      aria-labelledby="landing-family-title landing-family-description"
    >
      <title id="landing-family-title">A family together at home</title>
      <desc id="landing-family-description">
        A cozy blue home beneath a moonlit sky, with a family waving outside.
      </desc>
      <defs>
        <linearGradient id="landing-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#102D5B" />
          <stop offset=".58" stopColor="#285A98" />
          <stop offset="1" stopColor="#5E8DBC" />
        </linearGradient>
        <linearGradient id="landing-home" x1="0" y1="0" x2=".8" y2="1">
          <stop offset="0" stopColor="#FFFDF4" />
          <stop offset=".65" stopColor="#FFEAC5" />
          <stop offset="1" stopColor="#F5C98F" />
        </linearGradient>
        <linearGradient id="landing-roof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFB2A0" />
          <stop offset=".55" stopColor="#F77770" />
          <stop offset="1" stopColor="#C94F5D" />
        </linearGradient>
        <linearGradient id="landing-window" x1="0" y1="0" x2=".8" y2="1">
          <stop offset="0" stopColor="#FFF9C9" />
          <stop offset=".5" stopColor="#FFD979" />
          <stop offset="1" stopColor="#F3A94F" />
        </linearGradient>
        <linearGradient id="landing-door" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A96850" />
          <stop offset="1" stopColor="#633B37" />
        </linearGradient>
        <linearGradient id="landing-skin-warm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D38A62" />
          <stop offset="1" stopColor="#8A4B37" />
        </linearGradient>
        <linearGradient id="landing-skin-deep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B97753" />
          <stop offset="1" stopColor="#70402F" />
        </linearGradient>
        <linearGradient id="landing-skin-light" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2BD91" />
          <stop offset="1" stopColor="#C98160" />
        </linearGradient>
        <linearGradient id="landing-shirt-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD166" />
          <stop offset="1" stopColor="#E58725" />
        </linearGradient>
        <linearGradient id="landing-shirt-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#79E3B2" />
          <stop offset="1" stopColor="#1B9A79" />
        </linearGradient>
        <linearGradient id="landing-shirt-pink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB5D9" />
          <stop offset="1" stopColor="#D957A3" />
        </linearGradient>
        <linearGradient id="landing-shirt-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A6D8FF" />
          <stop offset="1" stopColor="#4C81D0" />
        </linearGradient>
        <filter id="landing-soft-shadow" x="-.25" y="-.25" width="1.5" height="1.7">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="3"
            floodColor="#071A35"
            floodOpacity=".32"
          />
        </filter>
        <filter id="landing-warm-glow" x="-.8" y="-.8" width="2.6" height="2.6">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      <rect x="4" y="4" width="352" height="168" rx="26" fill="url(#landing-sky)" />
      <circle
        cx="305"
        cy="33"
        r="19"
        fill="#FDE68A"
        opacity=".22"
        filter="url(#landing-warm-glow)"
      />
      <circle cx="305" cy="33" r="12" fill="#FFF2B0" />
      <circle cx="311" cy="28" r="12" fill="url(#landing-sky)" />
      <path d="M0 145Q78 124 148 145T360 143v33H0Z" fill="#3E8065" />
      <path d="M0 158Q95 143 185 157t175-4v23H0Z" fill="#245C4D" />

      <g className="landing-scene-stars" fill="#FDE68A">
        <circle cx="53" cy="30" r="2" />
        <circle cx="89" cy="53" r="1.7" />
        <circle cx="275" cy="62" r="2" />
        <path d="M324 65v7m-3.5-3.5h7" stroke="#FDE68A" strokeWidth="1.5" />
      </g>

      <g className="landing-scene-house" filter="url(#landing-soft-shadow)">
        <path d="m112 82 86-49 90 49-9 13-81-43-77 43Z" fill="#A94756" />
        <path d="m112 78 86-49 90 49-9 13-81-43-77 43Z" fill="url(#landing-roof)" />
        <path
          d="m124 78 74-42 78 42"
          fill="none"
          stroke="#FFD0B6"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".8"
        />
        <path d="M127 82h134v68H127z" fill="url(#landing-home)" />
        <path d="M261 82 278 91v59h-17Z" fill="#E8B77E" />
        <path d="M128 85h131" stroke="#FFFDF4" strokeWidth="3" opacity=".75" />
        <rect x="140" y="92" width="41" height="38" rx="8" fill="#D98E55" />
        <rect x="143" y="94" width="35" height="32" rx="6" fill="url(#landing-window)" />
        <path d="M160.5 95v30m-17-15h34" stroke="#FFF8DE" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M147 98h10" stroke="#FFF" strokeWidth="2" strokeLinecap="round" opacity=".8" />
        <rect x="218" y="97" width="35" height="54" rx="7" fill="#9A5A43" />
        <rect x="221" y="99" width="29" height="52" rx="6" fill="url(#landing-door)" />
        <path d="M225 104v37" stroke="#D39A73" strokeWidth="2" strokeLinecap="round" opacity=".75" />
        <circle cx="244" cy="127" r="2.5" fill="#FFE08A" />
        <ellipse cx="198" cy="153" rx="89" ry="5" fill="#C68C5D" />
        <rect x="115" y="148" width="171" height="6" rx="3" fill="#F3D19B" />
        <path d="M121 149h159" stroke="#FFF2D4" strokeWidth="2" strokeLinecap="round" opacity=".8" />
      </g>

      <g className="landing-scene-smoke" fill="#DBEAFE" opacity=".8">
        <circle cx="254" cy="42" r="5" fill="#E7F2FF" />
        <circle cx="262" cy="33" r="4" fill="#E7F2FF" />
        <circle cx="267" cy="24" r="3" fill="#E7F2FF" />
      </g>

      <ellipse cx="76" cy="164" rx="16" ry="4" fill="#102D46" opacity=".35" />
      <ellipse cx="133" cy="165" rx="12" ry="3" fill="#102D46" opacity=".35" />
      <ellipse cx="190" cy="165" rx="12" ry="3" fill="#102D46" opacity=".35" />
      <ellipse cx="280" cy="164" rx="16" ry="4" fill="#102D46" opacity=".35" />

      <g
        className="landing-scene-person landing-scene-parent"
        transform="translate(76 119)"
        filter="url(#landing-soft-shadow)"
      >
        <path d="M-8 11Q0 6 8 11l5 23h-26z" fill="url(#landing-shirt-gold)" />
        <ellipse cy="1" rx="9" ry="10" fill="url(#landing-skin-warm)" />
        <path d="M-9 0q1-10 10-9 7 1 8 8-7-4-18 1" fill="#38251F" />
        <path d="M-11 15-18 25" stroke="url(#landing-skin-warm)" strokeWidth="5" strokeLinecap="round" />
        <path d="M9 14 17 4" stroke="url(#landing-skin-warm)" strokeWidth="5" strokeLinecap="round" />
        <path className="landing-scene-wave" d="M16 5 20-2" stroke="url(#landing-skin-warm)" strokeWidth="5" strokeLinecap="round" />
        <path d="m-5 33-2 12m13-12 3 12" stroke="#344B6B" strokeWidth="6" strokeLinecap="round" />
        <path d="M-5 14q5-4 10 0" fill="none" stroke="#FFE4A5" strokeWidth="2" opacity=".8" />
        <circle cx="-3" cy="2" r="1" fill="#172554" />
        <circle cx="3" cy="2" r="1" fill="#172554" />
      </g>

      <g
        className="landing-scene-person landing-scene-child landing-scene-child-first"
        transform="translate(133 132) scale(.8)"
        filter="url(#landing-soft-shadow)"
      >
        <path d="M-8 11Q0 6 8 11l5 23h-26z" fill="url(#landing-shirt-green)" />
        <ellipse cy="1" rx="9" ry="10" fill="url(#landing-skin-deep)" />
        <path d="M-9 0q1-10 10-9 7 1 8 8-7-4-18 1" fill="#211A18" />
        <path d="M-11 15-17 23m20-8 7 8" stroke="url(#landing-skin-deep)" strokeWidth="5" strokeLinecap="round" />
        <path d="m-5 33-2 12m13-12 3 12" stroke="#344B6B" strokeWidth="6" strokeLinecap="round" />
        <path d="M-5 14q5-4 10 0" fill="none" stroke="#B6F3D2" strokeWidth="2" opacity=".8" />
        <circle cx="-3" cy="2" r="1" fill="#172554" />
        <circle cx="3" cy="2" r="1" fill="#172554" />
      </g>

      <g
        className="landing-scene-person landing-scene-child landing-scene-child-second"
        transform="translate(190 132) scale(.8)"
        filter="url(#landing-soft-shadow)"
      >
        <path d="M-8 11Q0 6 8 11l5 23h-26z" fill="url(#landing-shirt-pink)" />
        <ellipse cy="1" rx="9" ry="10" fill="url(#landing-skin-light)" />
        <path d="M-9 0q1-10 10-9 7 1 8 8-7-4-18 1" fill="#4B2D23" />
        <path d="M-11 15-17 23m20-8 7 8" stroke="url(#landing-skin-light)" strokeWidth="5" strokeLinecap="round" />
        <path d="m-5 33-2 12m13-12 3 12" stroke="#344B6B" strokeWidth="6" strokeLinecap="round" />
        <path d="M-5 14q5-4 10 0" fill="none" stroke="#FFD7EB" strokeWidth="2" opacity=".8" />
        <circle cx="-3" cy="2" r="1" fill="#172554" />
        <circle cx="3" cy="2" r="1" fill="#172554" />
      </g>

      <g
        className="landing-scene-person landing-scene-parent landing-scene-parent-right"
        transform="translate(280 119)"
        filter="url(#landing-soft-shadow)"
      >
        <path d="M-8 11Q0 6 8 11l5 23h-26z" fill="url(#landing-shirt-blue)" />
        <ellipse cy="1" rx="9" ry="10" fill="url(#landing-skin-deep)" />
        <path d="M-9 0q1-10 10-9 7 1 8 8-7-4-18 1" fill="#241C1A" />
        <path d="M-11 15-18 25m27-11 8 10" stroke="url(#landing-skin-deep)" strokeWidth="5" strokeLinecap="round" />
        <path className="landing-scene-wave landing-scene-wave-right" d="M-18 25-23 18" stroke="url(#landing-skin-deep)" strokeWidth="5" strokeLinecap="round" />
        <path d="m-5 33-2 12m13-12 3 12" stroke="#344B6B" strokeWidth="6" strokeLinecap="round" />
        <path d="M-5 14q5-4 10 0" fill="none" stroke="#C1E5FF" strokeWidth="2" opacity=".8" />
        <circle cx="-3" cy="2" r="1" fill="#172554" />
        <circle cx="3" cy="2" r="1" fill="#172554" />
      </g>

      <path d="M40 143h18m242 6h20" stroke="#A3E635" strokeWidth="3" strokeLinecap="round" />
      <circle className="landing-scene-firefly" cx="47" cy="117" r="2.5" fill="#FDE68A" />
      <circle className="landing-scene-firefly landing-scene-firefly-late" cx="319" cy="129" r="2" fill="#FDE68A" />
    </svg>
  );
}
