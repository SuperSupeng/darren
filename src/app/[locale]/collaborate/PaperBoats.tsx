// Both boats use the same folds. Their position and motion are independent.
function Sailboat({ small = false }: { small?: boolean }) {
  return <g transform={small ? 'translate(59 165) scale(.57)' : 'translate(235 118) scale(.92)'}>
    <g className={small ? 'boat-far' : 'boat-near'}>
      <path d="M1 180 133 151 264 173 119 209Z" fill="#152f53" />
      <path d="M23 172 105 52 112 161Z" fill="#fff9df" />
      <path d="M23 172 105 52 57 162Z" fill="#ffe3ad" />
      <path d="M113 171 119 10 239 151Z" fill={small ? '#2a6ca1' : '#ed5528'} />
      <path d="M113 171 119 10 155 151Z" fill={small ? '#1b456c' : '#b73625'} />
      <path d="M119 10 239 151 196 145Z" fill={small ? '#5fa7d3' : '#ff9552'} />
      <path d="M126 10 166 0 140 17 127 18Z" fill={small ? '#f05730' : '#234f76'} />
      <path d="M1 180 118 197 264 173 207 221 72 225Z" fill="#ffefc6" />
      <path d="M1 180 118 197 72 225Z" fill="#fffef5" />
      <path d="M118 197 264 173 207 221Z" fill="#fffaf0" />
      <path d="M72 225 118 197 207 221Z" fill="#edb970" />
      <path d="M75 225 86 231 199 228 207 221Z" fill="#194c65" />
      <path d="M78 236 213 231M47 246l92-1m38-3 47-2m-134 13h24" fill="none" stroke="#fff6ce" strokeWidth="4" strokeLinecap="round" opacity=".82"/>
    </g>
  </g>;
}

export default function PaperBoats() {
  return <svg className="partner-voyage" viewBox="0 0 560 430" fill="none" aria-hidden="true">
    <defs>
      <clipPath id="voyage-cutout">
        <path d="M35 211C59 127 163 41 277 27 409 8 522 76 525 190 529 298 393 400 247 408 109 415 1 331 35 211Z" />
      </clipPath>
      <linearGradient id="voyage-sky" x2="0" y2="1">
        <stop stopColor="var(--bay-sky)" /><stop offset="1" stopColor="var(--bay-horizon)" />
      </linearGradient>
      <linearGradient id="voyage-sea" x2=".12" y2="1">
        <stop stopColor="var(--bay-tide)" /><stop offset="1" stopColor="var(--bay-deep)" />
      </linearGradient>
    </defs>
    <g clipPath="url(#voyage-cutout)">
      <path fill="url(#voyage-sky)" d="M0 0h560v254H0z" />
      <circle cx="201" cy="124" r="58" fill="var(--bay-sun)" />
      <g fill="white" opacity=".77">
        <path d="M0 121q51-7 101-3c9-8 32-10 41-1 12-1 27-7 36 4l37 4H0Z"/>
        <path d="M327 74c20-4 36-6 56-6 8-7 19-12 40-7 22-17 43-10 65 3q40 0 68 10Z"/>
        <path opacity=".6" d="M250 157q35-7 67-6c12-9 28-10 47 0l71 7Z"/>
      </g>
      <path fill="var(--bay-far)" d="M0 190 54 163 88 172 138 152 163 169 173 165 250 215 321 192 352 175 379 181 421 162 456 166 535 98 560 254H0Z" />
      <path fill="var(--bay-ridge)" d="m0 139 67 50 22 4 11 9 18 3 39 21 66 10 120-19 63-21 28-17 16 6 61-32 34 15v95H0Z" />
      <path fill="var(--bay-cliff)" d="m0 181 94 42 65 14 220-7 59-11 38-17 27-3 52-27 10 93H0Z" />
      <path fill="url(#voyage-sea)" d="M0 235h560v200H0z" />
      <path fill="var(--bay-sun)" opacity=".55" d="M160 235h85l-64 7 45 5-57 5 77 8-103 6 54 10-59 6 11 5 90 8-103 2 10 9 81 7-120 4 43-9-53-14 77-1-63-11 44-12-33-4 39-11-26-8z"/>
      <g className="bay-glints" stroke="#fff4d7" strokeWidth="2.7" strokeLinecap="round" opacity=".73">
        <path d="M39 269h41m169-12h31m78-1h66m-10 15h27m16 7h49M25 306h67m74 17h46m65 42h51m-247-4h79m44 16h14m-48-29h42m171 4h75m-212 35h29"/>
      </g>
    </g>
    <Sailboat small />
    <Sailboat />
    <g className="bay-birds" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
      <path d="M40 97q13-4 25 5 4-17 20-21M87 60q9-3 17 3 4-12 14-14M127 82q7-2 13 3 2-8 12-11"/>
    </g>
    <g fill="var(--chapter-orange)">
      <path d="M485 39q1 22 20 24-18 2-20 24-3-22-20-24 18-3 20-24Z"/>
      <path d="M521 69q1 12 12 13-11 1-12 14-2-13-12-14 11-1 12-13Z"/>
    </g>
  </svg>;
}
