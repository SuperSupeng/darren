export function Flight() {
  return (
    <>
      <svg className="pass" viewBox="0 0 256 99" aria-hidden="true">
        <path fill="#fff7db" d="M0 0h188a7 7 0 0 0 14 0h54v41q-13 9 0 17v41h-54a7 7 0 0 0-14 0H0V58q13-8 0-17z" />
        <g stroke="#18453e" fill="none">
          <path d="M195 12v75" strokeDasharray="3 4" />
          <g transform="translate(46 48) rotate(-22)" strokeWidth="1.7">
            <circle r="28" />
            <ellipse rx="13" ry="28" />
            <path d="M0-28v56M-28 0h56M-24-14h48M-24 14h48" />
          </g>
          <path strokeWidth="2" d="M211 13v68m4-68v68m12-68v68m5-68v68m8-68v68" />
          <path strokeWidth="5" d="M221 13v68m15-68v68" />
        </g>
        <g fill="#174139">
          <text x="87" y="55" fontFamily="Newsreader,Georgia" fontSize="30" letterSpacing="1" fontStyle="italic">
            GTE
          </text>
          <text x="87" y="26" fontFamily="monospace" fontSize="10" letterSpacing="2">
            ALL CITIES
          </text>
          <text x="87" y="76" fontFamily="monospace" fontSize="9" letterSpacing="1.65">
            BOARDING PASS
          </text>
        </g>
        <path
          fill="#e64a2c"
          d="m148 50 10-3 6-12h4l-2 12 10 1 4-5h2l-2 8 2 8h-2l-4-5-10 1 2 12h-4l-6-12-10-3z"
          transform="rotate(-24 165 50)"
        />
      </svg>
      <svg className="flight" aria-hidden="true" viewBox="0 0 185 154">
        <path
          d="M3 138C68 139 102 117 92 85C84 60 54 76 69 97C81 114 119 95 140 47"
          fill="none"
          stroke="#17453b"
          strokeWidth="1.55"
          strokeDasharray="4 4"
        />
        <g className="plane" stroke="#133832" strokeLinejoin="round" strokeWidth="1.7">
          <path fill="#fffef0" d="M99 30 174 4 145 64l-17-22z" />
          <path fill="#a6dbd0" d="M118 38 174 4l-46 38-8 15z" />
          <path d="m120 57 12-10-4-5z" fill="#173930" />
        </g>
      </svg>
    </>
  );
}
export function Poster() {
  return (
    <>
      <svg className="poster" viewBox="0 0 600 400" aria-hidden="true">
        <path fill="#2052a4" d="M0 0h600v400H0z" />
        <circle cx="425" cy="364" r="312" fill="#1a417e" />
        <g transform="rotate(-24 370 220)" fill="none" stroke="#ffbda3" strokeWidth="1.2">
          <ellipse cx="370" cy="220" rx="405" ry="112" />
          <ellipse cx="370" cy="220" rx="464" ry="148" strokeDasharray="5 6" />
          <ellipse cx="370" cy="220" rx="380" ry="99" />
        </g>
        <text
          x="25"
          y="153"
          fill="#ffedba"
          fontFamily="Newsreader,Georgia"
          fontWeight="450"
          style={{ fontVariantNumeric: 'lining-nums' }}
          fontSize="168"
          letterSpacing="-11"
        >
          40
        </text>
        <text x="35" y="193" fill="#ffedba" fontFamily="monospace" fontSize="17" letterSpacing="6">
          CITIES
        </text>
        <path d="m45 292 29-21-10-28 26 16 18-26-1 33 37 5-32 12 19 32-31-17-19 29 2-36z" fill="#ff6231" />
        <path d="m249 9 4 15 15 4-15 4-4 15-4-15-15-4 15-4z" fill="#ffdc91" />
        <text x="27" y="376" fill="#ffedba" fontSize="15" fontFamily="monospace" letterSpacing="2">
          AI+X / MAY 2026
        </text>
      </svg>
    </>
  );
}
