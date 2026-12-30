import Signature from '@/components/spatial/Signature';
import { getAboutCopy } from '@/lib/about';
import './personal-note.css';

// Each range recedes into the same mist. The centre stays open beneath the signature.
function Foothills() {
  return <svg className="note-hills" aria-hidden="true" width="1440" height="310"
    viewBox="0 0 1440 310" preserveAspectRatio="none" fill="none">
    <defs>
      <linearGradient id="note-distance" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="currentColor" stopOpacity=".72" />
        <stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="note-ink" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="currentColor" stopOpacity=".78" />
        <stop offset="1" stopColor="currentColor" stopOpacity=".25" />
      </linearGradient>
    </defs>
    <g fill="url(#note-distance)">
      <path opacity=".35" d="M0 61 48 81 69 75 126 91 167 69 182 73 209 55 249 94 277 101 317 133 363 124 427 157 451 151 515 184 544 178 617 203 725 211 808 187 892 190 982 148 1020 157 1078 110 1119 117 1158 98 1203 119 1254 83 1283 89 1338 47 1370 61 1421 18 1440 17V290H0Z" />
      <path opacity=".52" d="M0 27 40 44 60 72 99 84 148 121 171 114 251 138 279 130 319 154 350 150 410 185 479 194 547 225 680 240 851 226 962 199 1029 191 1107 157 1160 164 1220 121 1261 126 1287 102 1338 130 1390 89 1440 74V310H0Z" />
    </g>
    <path fill="url(#note-ink)" opacity=".61" d="M0 112Q31 111 58 138L77 143Q110 161 124 159L189 186 250 190 298 211 332 208Q395 225 435 248L554 279 629 310H0ZM1440 137 1410 146 1351 170 1311 177 1271 195 1248 193 1192 215 1140 214Q1126 218 1070 246L923 271 842 310H1440Z" />
    <path fill="url(#note-ink)" d="M0 175 33 203 82 214 104 227 134 230 163 242 200 241 248 264 326 274 464 310H0ZM1440 210 1388 213 1364 234 1320 241 1293 256 1256 255 1205 276 1122 287 1050 310H1440Z" />
  </svg>;
}

export default function PersonalNote({ locale }: { locale: string }) {
  const copy = getAboutCopy(locale);
  return <section id="personal-note" className="about-note" aria-labelledby="about-personal-title">
    <div className="note-horizon" aria-hidden="true">
      <i className="note-sun" />
      <Foothills />
      <svg className="note-birds" viewBox="0 0 128 56" fill="none" stroke="currentColor" strokeLinecap="round">
        <path strokeWidth="1.9" d="M2 24q10-4 17 4 6-12 16-12M61 13q7-3 12 3 3-8 10-9" />
        <path strokeWidth="1.5" d="M98 42q6-1 10 4 5-5 12-3" />
      </svg>
    </div>
    <div className="note-letter">
      <header className="note-piece">
        <span className="about-caption" lang="en">05 &nbsp; / &nbsp; A personal note</span>
        <h2 id="about-personal-title">{copy.personalTitle}</h2>
      </header>
      <div className="note-piece">
        {copy.personalOpening.map(line => <p key={line}>{line}</p>)}
      </div>
      <blockquote className="note-wish">
        <span className="note-piece">{copy.wish[0]}</span>{locale === 'zh' ? null : ' '}
        <span className="note-piece">{copy.wish[1]}</span>
      </blockquote>
      <div className="note-afterword">
        {copy.personal.map(line => <p className="note-piece" key={line}>{line}</p>)}
      </div>
      <div className="note-autograph" role="img" aria-label="Darren Su">
        <Signature />
        <span lang="zh-CN" aria-hidden="true">苏鹏</span>
      </div>
    </div>
  </section>;
}
