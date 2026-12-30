// Both boats use the same folds. Their position and motion are independent.
function Sailboat({ small = false }: { small?: boolean }) {
  return <g transform={small ? 'translate(318 101) scale(.69)' : 'translate(910 40) scale(1.11)'}>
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
  return <svg className="partner-voyage" viewBox="0 0 1440 405" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="voyage-sky" x2="0" y2="1">
        <stop stopColor="var(--bay-sky)" stopOpacity="0"/><stop offset="1" stopColor="var(--bay-horizon)" />
      </linearGradient>
      <linearGradient id="voyage-sea" x2=".12" y2="1">
        <stop stopColor="var(--bay-tide)" /><stop offset="1" stopColor="var(--bay-deep)" />
      </linearGradient>
    </defs>
    <path d="M0 0h1440v228H0z" fill="url(#voyage-sky)" />
    <circle cx="749" cy="164" r="70" fill="var(--bay-sun)"/>
    <g className="bay-mist" fill="white" opacity=".72">
      <path d="M96 106q29-7 62-6 16-17 48-9 42-66 91-23 38-8 55 20 18-2 39 11l67 7z"/>
      <path d="M950 99q30-8 84-10 19-18 50-12 32-55 79-27 38-8 53 27 25-8 56 11l101 11z"/>
      <path d="M567 150l61-7q28-11 53 0 36-5 49 5l56 4z"/>
    </g>
    <path fill="var(--bay-far)" d="M0 193 151 91 228 151 305 131 441 174 548 125 663 180 761 206 817 195 914 141 989 172 1137 101 1210 150 1310 97 1440 130V240H0Z" />
    <path fill="var(--bay-ridge)" d="M0 63 97 88 203 165 239 149 300 182 457 158 621 200 709 223 861 201 931 179 1010 193 1191 114 1251 136 1371 57 1440 83V240H0Z" />
    <path fill="var(--bay-cliff)" d="M0 96 111 127 168 178 246 172 322 196 420 177 551 214 730 228 960 214 1098 198 1166 177 1251 178 1370 96 1440 57V232H0Z" />
    <path fill="url(#voyage-sea)" d="M0 226h1440v179H0z" />
    <path fill="var(--bay-sun)" opacity=".7" d="M701 226h106l-73 12 93 6-98 13 77 8-110 4 83 8-131 9 89 8-43 9 119 4-143 5 105 8-86 7 136 5-178 4 40-11-55-10 71-10-79-6 54-12-19-8 73-7-66-10 83-9-60-9 49-7z"/>
    <g className="bay-glints" stroke="#fff4d7" strokeWidth="2.7" strokeLinecap="round" opacity=".72">
      <path d="M128 309h51m57-35h66m217 16h52m17-39h51m292 73h52m76 8h49M90 256h112m-60 87h81m620-67h51m272 4h97m64-36h75m-102 75h57m-810 10h47m192-38h40"/>
    </g>
    <Sailboat small/><Sailboat/>
    <g className="bay-birds" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
      <path d="M468 92q13-4 25 5 4-17 20-21m17-26q9-3 17 3 4-12 14-14M526 120q7-2 13 3 2-8 12-11M886 84q13-4 25 5 4-17 20-21"/>
    </g>
    <path fill="var(--space-paper)" d="M0 341Q228 418 664 374T1440 346V405H0Z"/>
  </svg>;
}
