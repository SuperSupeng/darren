import Image from 'next/image';
import Signature from '../spatial/Signature';
import { projectContour } from './cut-paper';

// A hand-drawn outline registered to the uncropped 3:2 original.
const figure = 'M185 559L187 529Q179 512 189 498Q198 463 228 461Q248 451 332 436Q327 431 337 396Q307 404 291 390Q273 373 278 332L287 319Q293 297 301 289L302 279 309 267 311 250 316 229 326 221Q324 213 332 211Q362 199 397 190L401 186Q390 176 393 140L391 119 393 100 387 91Q402 62 423 54L437 49Q461 53 484 65Q516 77 509 100L504 125Q514 136 501 159L492 162 487 180 507 186Q557 210 582 235L589 245Q606 307 616 375Q613 427 600 448L568 459Q596 467 607 506L618 537 616 560Z';

export function PortraitArt({ eager = false }: { eager?: boolean }) {
  return <>
    <svg width="0" height="0" aria-hidden="true" className="paper-defs">
      <clipPath id="darren-silhouette" clipPathUnits="objectBoundingBox">
        <path d={figure} transform="scale(.00119047619 .00178571429)" />
      </clipPath>
      <clipPath id="portrait-bottom" clipPathUnits="objectBoundingBox">
        <path d="M0 0H1V.72C.91 .876 .727 1 .491 .99Q.16 .98 0 .74Z"/>
      </clipPath>
    </svg>
    <span className="portrait-sky" />
    <svg viewBox="0 0 400 400" className="portrait-wind" aria-hidden="true" fill="none">
      <g className="paper-sun" stroke="#ff7941" strokeWidth="3.4" strokeLinecap="round">
        {Array.from({length:16},(_,i)=><path key={i} d={i%2?'M313 22v12':'M313 15v18'} transform={`rotate(${i*22.5} 313 73)`}/>)}
        <circle cx="313" cy="73" r="30" fill="#ff904b" stroke="none"/>
      </g>
      <path d="M36 257 C-76 220 104 91 271 120 C402 143 419 210 343 236" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 7" strokeLinecap="round"/>
      <g className="paper-moon" fill="#ffdb91">
        <path d="M331 38A35 35 0 1 0 365 94A41 41 0 0 1 331 38"/>
        <path d="M361 40l3 10 9 3-9 3-3 10-3-10-9-3 9-3zM301 21l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
      </g>
      <g className="paper-birds" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M26 107Q48 97 64 110Q60 88 82 77M66 136Q82 128 94 136Q95 119 109 114"/>
      </g>
    </svg>
    <span className="portrait-mask"><span className="portrait-photo">
      <Image src="/photo.jpg" alt="Darren Su" fill loading={eager ? 'eager' : 'lazy'}
        sizes={eager ? '(max-width: 454px) 92vw, (max-width: 760px) 420px, (max-width: 1320px) 52vw, 690px' : '(max-width:720px) 129vw, 830px'} />
    </span></span>
    <svg viewBox="0 0 400 400" className="portrait-flourish" fill="none" aria-hidden="true">
      <path d="M90 260C-8 315 -13 373 111 355C238 337 475 203 384 175C370 171 362 171 343 174" stroke="var(--paper-orange)" strokeWidth="3.5" strokeLinecap="round" pathLength="1"/>
      <path d="M75 293l6 16 19 3-16 8-2 18-9-16-19-2 16-9z" fill="#ffbb44"/>
    </svg>
    <Signature/>
  </>;
}

export function CloudBank() {
  return <svg className="field-clouds" aria-hidden="true" viewBox="0 0 1440 212" preserveAspectRatio="none">
    <path d="M0 78Q75 19 180 55Q283-34 415 81Q522 43 636 106Q759 72 835 109Q963 37 1078 81Q1270-28 1440 41V212H0Z" fill="currentColor" opacity=".45"/>
    <path d="M0 56C61 32 139 63 176 103C232 68 339 83 376 138C490 99 571 131 623 161C671 127 770 110 830 144C875 104 929 88 1000 111C1057 59 1148 48 1202 73C1270-4 1399 2 1440 23V212H0Z" fill="currentColor"/>
  </svg>;
}

export function ProjectWindow() {
  return <svg className="paper-defs" width="0" height="0" aria-hidden="true">
    <defs>
      <clipPath id="project-cut" clipPathUnits="objectBoundingBox">
        <path className="project-contour" d={projectContour(0)} transform="scale(.01)" />
      </clipPath>
      {[0,1,2].map(i=><clipPath key={i} id={`project-cut-${i}`} clipPathUnits="objectBoundingBox"><path d={projectContour(i)} transform="scale(.01)"/></clipPath>)}
    </defs>
  </svg>;
}

export function Postmark() {
  return <svg aria-hidden="true" viewBox="0 0 140 140" className="field-postmark">
    <defs><path id="field-mark" d="M70 70m-49 0a49 49 0 1 1 98 0a49 49 0 1 1-98 0"/></defs>
    <circle cx="70" cy="70" r="66" fill="var(--paper-orange)" />
    <circle cx="70" cy="70" r="61" fill="none" stroke="currentColor" />
    <circle cx="70" cy="70" r="40" fill="none" stroke="currentColor" />
    <text textAnchor="middle" fill="currentColor" fontSize="12" letterSpacing="2.2" fontFamily="monospace">
      <textPath href="#field-mark" startOffset="25%">DARREN SU</textPath>
      <textPath href="#field-mark" startOffset="75%">FIELD NOTES</textPath>
    </text>
    <g stroke="currentColor" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M42 83 61 54 70 68 78 57 99 83H42ZM55 65l6 3 6-4m7 0 6 4 4-3"/>
      <circle cx="72" cy="48" r="4" fill="currentColor"/>
    </g>
  </svg>;
}

export function RecordLabel() {
  return <svg viewBox="0 0 160 160" aria-hidden="true" className="record-label">
    <defs><path id="record-title" d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0" /></defs>
    <circle cx="80" cy="80" r="79" fill="#fa6a3c"/>
    <path d="M1 80H159A79 79 0 0 1 1 80Z" fill="#db4326"/>
    <circle cx="80" cy="80" r="48" stroke="#ffeccf" fill="none"/>
    <text fill="#fff5dd" textAnchor="middle" letterSpacing="1">
      <textPath href="#record-title" startOffset="25%" fontFamily="var(--font-display,serif)" fontSize="21">Re:Organize</textPath>
      <textPath href="#record-title" startOffset="75%" fontFamily="monospace" fontSize="11">DARREN SU · PODCAST</textPath>
    </text>
    <circle cx="80" cy="80" r="6" fill="#ffeccf"/>
  </svg>;
}

export function TopicArt({index}:{index:number}) {
  return <svg className="topic-art" viewBox="0 0 72 72" aria-hidden="true">
    {index===0 ? <>
      {[0,60,120].map(angle=><ellipse key={angle} rx="13" ry="34" cx="36" cy="36" transform={`rotate(${angle} 36 36)`} fill="none" stroke="currentColor" strokeWidth="3"/>)}
      <circle cx="36" cy="36" r="7" fill="currentColor"/>
    </> : index===1 ? <>
      <path d="M2 36 Q36 -13 70 36Q36 85 2 36Z" fill="currentColor" />
      <circle cx="36" cy="36" r="16" fill="var(--space-paper)"/><circle className="search-eye" cx="36" cy="36" r="8" fill="currentColor"/>
    </> : <>
      <path d="M5 37C5 17 17 5 36 5S67 18 67 36 53 67 36 67 5 56 5 37Z M5 36H67M36 5C12 24 12 49 36 67C60 49 60 24 36 5ZM10 19Q36 30 62 19M10 53Q36 42 62 53" stroke="currentColor" strokeWidth="3" fill="none"/>
    </>}
  </svg>;
}
