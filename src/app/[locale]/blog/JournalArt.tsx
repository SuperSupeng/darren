import { getImageProps } from 'next/image';

const { props: screen } = getImageProps({
  src: '/blog/ai-employees/agent-town.png',
  alt: '',
  width: 320,
  height: 180,
});

export function EditorialDesk({ zh }: { zh: boolean }) {
  return (
    <svg className="desk" viewBox="0 0 660 426" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="journal-sky" x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset="1" stopColor="var(--paper)" />
        </linearGradient>
        <linearGradient id="journal-case" x2=".35" y2="1">
          <stop stopColor="#fff7da" />
          <stop offset="1" stopColor="#e7d5a8" />
        </linearGradient>
        <linearGradient id="journal-keyface" x2="0" y2="1">
          <stop stopColor="#fff8de" />
          <stop offset="1" stopColor="#dbc393" />
        </linearGradient>
        <pattern id="journal-dotted" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".81" fill="#20493b" opacity=".38" />
        </pattern>
        <pattern id="journal-keys" width="18" height="14" patternUnits="userSpaceOnUse">
          <rect width="16" height="13" rx="2" fill="#574d3c" />
          <rect width="15" height="10" x=".3" y=".4" rx="1.6" fill="#fff3cd" />
        </pattern>
        <clipPath id="journal-screen">
          <rect x="196" y="95" width="237" height="141" rx="13" />
        </clipPath>
        <pattern id="journal-lines" width="3" height="3" patternUnits="userSpaceOnUse">
          <path stroke="#212c1f" opacity=".19" d="M0 0H3" />
        </pattern>
        <g id="journal-spar">
          <path d="M0-13Q1-1 10 0Q1 1 0 13Q-1 1 -10 0Q-1-1 0-13Z" />
        </g>
        <g id="journal-sheet">
          <path d="M0 0H127L142 10H11Z" fill="#fff5d0" />
          <path d="M11 10H142V16H11L0 6V0L11 10" fill="#e1cda0" />
          <path d="M24 13H90M94 13H128" stroke="#978964" strokeWidth=".9" />
        </g>
      </defs>
      <path
        fill="url(#journal-sky)"
        d="M37 353Q4 299 65 259C94 239 49 145 155 112Q189 101 207 73C263-16 421 10 460 69S633 114 600 228C583 284 673 333 605 363Z"
      />
      <circle cx="514" cy="117" r="62" fill="#f4bc6c" />
      <circle cx="525" cy="126" r="64" fill="url(#journal-dotted)" opacity=".5" />
      <g opacity=".8" fill="#fff9e7">
        <path d="M428 129Q448 106 490 120Q522 87 563 125Q588 119 617 139H427Z" />
        <path d="M55 167Q68 151 89 153Q114 114 152 151Q162 150 190 169H55Z" />
      </g>
      <g fill="#de522d" className="stars">
        <use href="#journal-spar" transform="translate(118 90)" />
        <use href="#journal-spar" transform="translate(601 197) scale(.78)" />
        <use href="#journal-spar" transform="translate(561 182) scale(1.2)" />
      </g>
      <g stroke="#28483d" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.7">
        <path d="M65 354H619" stroke="var(--ink)" opacity=".75" />
        <path d="M106 355H576L603 365H123Z" fill="#487968" opacity=".18" stroke="none" />
        <path d="M208 312L210 346Q211 354 220 354H443Q453 354 455 347L475 326V311" fill="#9e8d65" />
        <path d="M218 336H446L447 348H218Z" fill="#e1cc9f" strokeWidth="1.5" />
        <path
          d="M160 74L198 45Q203 42 214 42H476Q493 42 493 58V286Q493 298 482 309L456 332L387 287V71Z"
          fill="#c1b18a"
        />
        <path d="M455 304L489 277V68L459 88Z" fill="url(#journal-dotted)" stroke="none" />
        <path d="M159 76L199 46Q206 43 214 43H476Q486 43 489 48L452 80Z" fill="#fffae6" strokeWidth="1.8" />
        <path d="M432 55H283M423 60H274M415 65H265" stroke="#655e48" strokeWidth="3" />
        <rect x="154" y="70" width="309" height="265" rx="16" fill="url(#journal-case)" strokeWidth="3.5" />
        <path
          d="M165 83H441Q452 83 452 100V240Q452 260 432 260H192Q169 260 169 239V97Q170 86 179 84Z"
          fill="#b7a888"
          stroke="none"
        />
        <rect x="180" y="88" width="262" height="164" rx="19" fill="#253c34" />
        <g clipPath="url(#journal-screen)" transform="translate(-4 3)">
          <image width="237" height="141" x="196" y="95" preserveAspectRatio="xMidYMid slice" href={screen.src} />
          <rect x="196" y="95" width="237" height="141" fill="url(#journal-lines)" stroke="none" />
          <path d="M195 93H322L249 239H195Z" fill="white" opacity=".12" stroke="none" />
          <path
            className="cursor"
            d="M331 147L332 169L338 164L344 174L348 171L342 161L350 160Z"
            fill="#fff"
            strokeWidth="2"
            stroke="#213932"
          />
        </g>
        <rect x="332" y="282" width="107" height="10" rx="4" fill="#625d4a" />
        <path d="M338 286H433" stroke="#152f28" strokeWidth="3.5" />
        <rect x="178" y="278" width="26" height="26" rx="4" fill="#f7eed1" strokeWidth="1.7" />
        <path d="M185 284v4M197 284v4M185 294Q191 300 197 294" strokeWidth="2" fill="none" />
        <circle className="light" cx="425" cy="311" r="4.5" fill="#e45327" strokeWidth="1.2" />
        <path
          d="M474 223L483 216M474 230L483 223M474 237L483 230M474 244L483 237M474 251L483 244"
          strokeWidth="3"
        />
        <path d="M418 362C487 355 461 391 543 374Q611 360 559 349" stroke="#8a7951" strokeWidth="4" fill="none" />
        <path d="M195 350L439 348L464 388L465 396Q464 401 451 401L167 403Q156 404 156 398V390Z" fill="#bcaa82" />
        <path
          d="M195 343H434Q441 343 444 348L463 386Q466 393 457 393L162 394Q153 394 158 386Z"
          fill="url(#journal-keyface)"
        />
        <path d="M195 349H433L447 385H172Z" fill="url(#journal-keys)" strokeWidth="1.2" />
        <path d="M227 376H369L373 385H222Z" fill="#fff9d9" strokeWidth="1.5" />
        <path d="M415 363H435L440 372H417Z" fill="#ee5428" strokeWidth="1.5" />
        <path d="M195 324C113 325 116 371 83 369S31 369 33 392Q36 408 90 396" fill="none" />
        <g transform="translate(67 358) rotate(-11 36 21)">
          <path d="M0 25C2-2 57-3 66 8Q90 33 67 45H9Q-3 43 0 25Z" fill="#ab9670" />
          <path d="M0 25C0 3 46-9 66 8Q78 27 63 36L14 37Q1 37 0 25Z" fill="#f4e3ba" />
          <path d="M9 12L24 26L48 23L34 6Z" fill="#fdf7e5" strokeWidth="1.5" />
        </g>
        <g transform="translate(90 282)">
          <path d="M5 47Q9-4-28-43M4 36Q22-18 54-50M-2 15Q-1-41-23-71M-1 24Q13-33 27-79" fill="none" />
          <path d="M-4 12Q-56 10-56-36Q-19-38-4 12" fill="#458370" />
          <path d="M10 25Q25-14 65-9Q60 24 10 25" fill="#a2b258" />
          <path d="M2-11Q-35-31-29-81Q6-66 2-11" fill="#a5b76b" />
          <path d="M6-20Q-2-74 32-94Q47-50 6-20" fill="#387b57" />
          <path d="M18-14Q23-62 70-57Q59-19 18-14" fill="#72a776" />
          <path d="M-34 17H40L30 69Q29 72 22 72H-19Q-26 72-27 64Z" fill="#cc603c" />
          <path d="M-26 22H7L1 72H-23Z" fill="#ed8044" stroke="none" />
          <rect x="-39" y="11" width="83" height="15" rx="4" fill="#f09a64" />
        </g>
        <g transform="translate(459 232)" strokeWidth="1.65">
          <path d="M-12 115H138L164 131H7Z" fill="#214c41" />
          <path d="M7 130H164V141H7L-12 124V115Z" fill="#c94c28" />
          <use href="#journal-sheet" x="1" y="113" />
          <use href="#journal-sheet" x="-5" y="107" />
          <use href="#journal-sheet" x="2" y="101" />
          <use href="#journal-sheet" x="6" y="95" />
          <use href="#journal-sheet" x="3" y="89" />
          <use href="#journal-sheet" x="-3" y="83" />
          <use href="#journal-sheet" x="6" y="77" />
          <use href="#journal-sheet" x="14" y="71" />
          <use href="#journal-sheet" x="1" y="65" />
          <use href="#journal-sheet" x="-4" y="59" />
          <use href="#journal-sheet" x="3" y="53" />
          <use href="#journal-sheet" x="0" y="47" />
          <use href="#journal-sheet" x="7" y="41" />
          <use href="#journal-sheet" x="3" y="35" />
          <use href="#journal-sheet" x="-4" y="29" />
          <use href="#journal-sheet" x="-9" y="23" />
          <use href="#journal-sheet" x="-6" y="17" />
          <path d="M-7 17Q17 25 23 3L129-11L145 13Q143 29 128 27H5Z" fill="#fff9dc" />
          <path d="M5 23Q30 24 34 8L128-5L138 8" fill="none" stroke="#aa9367" />
          <path d="M80 27H126V62L105 53L82 65Z" fill="#e54a29" />
          <path d="M96 39L102 45L115 33" stroke="#fff1bd" strokeWidth="4" fill="none" />
        </g>
        <g className="inbox" transform="translate(0 0)">
          <path
            d="M385 35Q385 24 398 24H532Q545 24 545 37V70Q545 82 532 82H444L420 100L424 82H397Q385 82 385 70Z"
            fill="#e9552e"
            strokeWidth="2.5"
          />
          <text x="465" y="61" fill="white" stroke="none" textAnchor="middle" fontSize="21" fontWeight="600">
            {zh ? '请你确认一下' : 'Please review'}
          </text>
        </g>
      </g>
    </svg>
  );
}

export function Notebook() {
  return (
    <svg viewBox="0 0 170 166" aria-hidden="true" stroke="#25493f" strokeWidth="2.3" strokeLinejoin="round">
      <g transform="rotate(7 89 88)">
        <path fill="#d9733e" d="M13 40Q13 33 20 33H67L78 44H151Q157 44 157 51V145H13Z" />
        <g transform="rotate(-17 43 32)">
          <rect x="22" y="28" width="87" height="106" rx="2" fill="#f9efc6" />
          <path d="M35 42H74M35 52H68M35 62H83M35 72H78M35 82H88M35 92H79" opacity=".7" />
        </g>
        <rect x="58" y="18" width="86" height="103" rx="3" fill="#fff6dc" />
        <path d="M69 31H105M69 39H94M68 48H102" opacity=".7" />
        <path fill="#84b9a2" d="M53 60L95 60L101 69H152L142 144H46Z" />
        <path fill="#f2b457" d="M2 80Q1 75 7 75H51L58 84H137Q142 84 143 92L157 145H13Z" />
        <path d="M31 95H72L75 110H34Z" fill="#fffce1" />
        <path d="M39 103H64" strokeWidth="1.2" />
        <g transform="rotate(13 117 51)">
          <path fill="#ffdc75" d="M106 62Q106 55 100 48C81 20 133 3 138 33Q140 44 129 54L128 62Z" />
          <path d="M114 61L109 38L116 43L124 37L120 61M108 67H127M110 73H124" fill="none" />
          <path
            d="M119 10V2M142 15L148 9M150 32H160M91 19L83 14"
            strokeWidth="3.4"
            strokeLinecap="round"
            stroke="#d06330"
          />
        </g>
      </g>
    </svg>
  );
}

export function RecordPlayer() {
  return (
    <div className="deck" aria-hidden="true">
      <div className="record">
        <div className="record-label">
          <b>Re:</b>
          <b>Organize</b>
        </div>
      </div>
      <div className="arm">
        <span></span>
      </div>
      <div className="knob"></div>
      <div className="led"></div>
    </div>
  );
}
