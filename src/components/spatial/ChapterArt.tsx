import { RecordLabel } from '../studio/PaperArt';

export type Chapter = 'work' | 'notes' | 'podcast' | 'series' | 'consulting' | 'services';

function Flight() {
  return <svg className="chapter-route" viewBox="0 0 480 320" fill="none">
    <path className="chapter-trace" d="M18 218C-12 148 112 68 246 68S467 128 450 201C426 295 245 307 231 246S372 149 419 58" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" strokeDasharray="2 8" />
    <g fill="#ffb72e"><path d="M82 54q2 24 24 25-22 2-24 26-3-24-24-26 21-1 24-25M378 207q3 34 32 37-29 1-32 36-2-35-30-36 28-3 30-37"/></g>
    <path d="M39 222l13-26m-4 24 18-11m-36 6 2-16" stroke="#ff6939" strokeWidth="5" strokeLinecap="round"/>
    <g className="chapter-glider">
      <path fill="#ff6535" d="M366 32L459 7l-41 70-9-30Z"/>
      <path fill="#bd3422" d="M393 41l66-34-50 40-16 20Z"/>
      <path fill="#f89558" d="M393 67l11-23 5 3Z"/>
    </g>
  </svg>;
}

function Notebook({ series }: { series: boolean }) {
  return <svg className="chapter-subject" viewBox="0 0 480 320" fill="none" strokeLinejoin="round">
    {series && <g transform="rotate(6 245 180)">
      <path fill="#ec592d" d="M80 172L352 152l24 88-254 42Z"/>
      <path fill="#fff0c4" d="M108 185L342 162l24 72-239 37Z"/>
    </g>}
    <g transform="rotate(-10 230 160)">
      <path fill="#18375f" d="M74 82Q157 57 212 90Q303 50 367 78L390 249Q341 231 239 261Q161 235 80 258Z"/>
      <path fill="#2864b8" d="M79 74Q142 58 218 88Q318 39 359 69L384 239Q329 220 239 249Q163 223 87 248Z"/>
      <path fill="#e9ce93" d="M87 75Q180 68 219 85Q281 44 356 68L379 229Q314 215 239 244Q165 215 93 236Z"/>
      <path fill="#fff6d9" d="M90 63Q164 43 219 82L238 239Q196 205 99 225Z"/>
      <path fill="#fffdf2" d="M219 82Q260 42 350 51L372 221Q301 204 238 239Z"/>
      <path fill="#eddfba" d="M219 82Q229 70 241 68L248 232L238 239Z"/>
      {Array.from({length:7},(_,i)=><path key={i} transform={`translate(${i*1.7} ${i*17})`} d="M108 91q49-10 91 10M247 96q33-21 88-18" stroke="#93b4cd" strokeWidth="1.4"/>)}
      <path d="M116 114q17-20 21-11t13 1q11 13 36 6M119 127q14 4 23-4t24 3M127 142q9-9 16-1t28 1m4 1 12 2" stroke="#1f5092" strokeWidth="3" strokeLinecap="round"/>
      <path d="M195 221l5 48 10-12 13 9-7-37Z" fill="#ed5129"/>
    </g>
    <g className="chapter-pencil">
      <path d="M288 197L362 22l30 11-76 176-33 29Z" fill="#ffb334"/>
      <path fill="#e84821" d="M298 200l76-174 18 7-76 176Z"/>
      <path fill="#ff7044" d="M288 197l74-175 9 3-75 175Z"/>
      <path fill="#193c6c" d="M356 36l30 12 7-15-30-13Z"/>
      <path d="M316 209l-33 29 5-41 9 4 6-2 5 7Z" fill="#f6d390"/>
      <path d="M283 238l3-17 11 5Z" fill="#193c6c"/>
    </g>
  </svg>;
}

function Instrument({ talk }: { talk: boolean }) {
  return <svg className="chapter-subject" viewBox="0 0 480 320" fill="none" strokeLinecap="round">
    {!talk && <>
      <path d="M213 174l-80 116m90-113 71 102m-73-98 5 101" stroke="#15395d" strokeWidth="14"/>
      <path d="M213 174l-80 116m90-113 71 102m-73-98 5 101" stroke="#fda731" strokeWidth="8" strokeDasharray="87 180"/>
    </>}
    <g transform="rotate(-22 222 155)">
      {talk && <path fill="#173b61" d="M150 169h53l-14 106-35-6 6-50Z"/>}
      <path fill="#163b65" d="M54 135h108v40H54Z"/>
      <path fill="#3877bb" d="M93 123h115v63H93Z"/>
      <path fill="#f9af2c" d="M106 127h85v53H106Z"/>
      <path fill="#f25e2f" d={talk ? 'M148 119Q255 116 349 39V260Q235 188 148 190Z':'M152 108H344V205H152Z'}/>
      <path d={talk ? 'M172 141Q233 145 303 104':'M168 125H310'} stroke="#ff9854" strokeWidth="12"/>
      <path fill="#b83124" d={talk ? 'M152 174Q234 175 339 218L349 260Q236 189 148 190Z':'M152 183H344V205H152Z'}/>
      <path d="M152 110v92" stroke="#203756" strokeWidth="9"/>
      <ellipse cx="344" cy="153" rx={talk?45:34} ry={talk?110:64} fill="#143252" stroke="#ffba39" strokeWidth="11"/>
      {talk ? <ellipse cx="330" cy="154" rx="21" ry="35" fill="#ffecd1"/> :
        <><ellipse cx="349" cy="150" rx="22" ry="45" fill="#4394d8"/><path d="M341 150q-1-25 10-33" stroke="#fff" strokeWidth="6"/></>}
      <path d="M390 145l37-9m-39-14 19-13m-12 63 37 8" stroke="#ff7336" strokeWidth="7"/>
    </g>
    {!talk && <circle cx="220" cy="185" r="19" fill="#ffb229" stroke="#143252" strokeWidth="9"/>}
  </svg>;
}

function Landscape() {
  return <>
    <div className="chapter-landscape"/>
    <svg className="chapter-subject" viewBox="0 0 480 320" fill="none">
      <g transform="rotate(-16 105 213)">
        <path d="M60 161l28-15 27 15 27-15 25 15v102l-25-14-27 13-27-12-28 13z" fill="#fff4cc" stroke="#fffef5" strokeWidth="7"/>
        <path d="M88 146l27 15v101l-27-12Zm54 0 25 15v102l-25-14Z" fill="#f4da9e"/>
        <path d="M60 233l35-43 17 12 30-31 25 37v55l-25-14-27 13-27-12-28 13Z" fill="#488d68"/>
        <path d="M75 247Q124 226 119 211t15-20" stroke="#fff" strokeWidth="4" strokeDasharray="4 3"/>
        <path d="M136 198Q85 132 136 130T136 198" fill="#ff5b27"/>
        <circle cx="136" cy="153" r="10" fill="#fff1db"/>
      </g>
      <g transform="rotate(15 336 227)">
        <circle cx="336" cy="227" r="61" fill="#205fa9" stroke="#f3b839" strokeWidth="7"/>
        <circle cx="336" cy="227" r="49" stroke="white" strokeDasharray="1 5" strokeWidth="7"/>
        <g className="chapter-compass">
          <path d="M336 180l-12 47 12 48 13-48Z" fill="#fff4d6"/><path d="M336 180l-12 47h25Z" fill="#ff572a"/>
          <circle cx="336" cy="227" r="6" fill="#ffd066"/>
        </g>
      </g>
    </svg>
  </>;
}

export function ChapterArt({ kind }: { kind: Chapter }) {
  return <div aria-hidden="true" className={`chapter-art chapter-${kind}`}>
    <Flight/>
    {kind === 'work' ? <Landscape/> :
      kind === 'podcast' ? <>
        <div className="chapter-vinyl"><RecordLabel/></div>
        <div className="chapter-beat">{[20,48,27,72,96,55,26,62,21].map((h,i)=><i key={i} style={{height:h+'%',animationDelay:-i*.15+'s'}}/>)}</div>
      </> : kind === 'series' || kind === 'notes' ? <Notebook series={kind==='series'}/> : <Instrument talk={kind==='services'}/>}
  </div>;
}
