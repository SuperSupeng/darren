import type { consultingCopy } from '@/lib/consulting-copy';

type Focus = (typeof consultingCopy)['en']['directions'][number]['id'];

export function FocusArt({ kind }: { kind: Focus }) {
  return <svg className="focus-art" viewBox="0 0 160 108" fill="none" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'ai-organization' ? <>
      <path d="M18 61C17 8 82 12 106 12c63 2 44 67 2 77C79 95 21 109 18 61" fill="#cfe7f8" />
      <path d="M55 47 119 57 75 86Z" stroke="#32628c" strokeWidth="2" strokeDasharray="3 5"/>
      <path d="M35 14h42a12 12 0 0 1 12 12v18a12 12 0 0 1-12 12H58L42 69V56h-7a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12" fill="#2661a2"/>
      <path d="M38 30h36M38 41h22" stroke="#e6f8ff" strokeWidth="4"/>
      <g className="focus-reply">
        <path d="M90 38h38a13 13 0 0 1 13 13v15a13 13 0 0 1-13 13h-3l3 11-19-11H90a12 12 0 0 1-12-12V50a12 12 0 0 1 12-12" fill="#f06432"/>
        {[95,109,123].map(x => <circle key={x} cx={x} cy="59" r="3.5" fill="#fff3d6"/>)}
      </g>
      <path d="M108 6q1 12 12 13-11 1-12 13-2-12-13-13 11-1 13-13" fill="#ffae24"/>
    </> : kind === 'ai-applications' ? <>
      <path d="M18 56C24 14 60 2 99 11c57 13 45 65 9 78C66 104 11 98 18 56" fill="#f9dfaa"/>
      <path d="m100 66 5-53h15l4 68Z" fill="#e2532b"/>
      <path d="M106 23h13l1 9h-15" fill="#fff4d6"/>
      <path d="M26 52 61 30v23l36-22v22l34-20v55H26Z" fill="#1f6089"/>
      <path d="m26 52 35-22v23l36-22v22l34-20" stroke="#173f63" strokeWidth="5"/>
      {[36,55,74].map(x => <path key={x} d={`M${x} 62h10v13h-10z`} fill="#ffe9b7"/>)}
      <path d="M96 63h24v25H96Z" fill="#163455" />
      <path d="M19 89h122" stroke="#133e50" strokeWidth="5"/>
      <g className="focus-gear" transform="translate(59 24)">
        <circle r="16" fill="#337c70" stroke="#337c70" strokeWidth="8" strokeDasharray="7 5.57"/>
        <circle r="7" fill="#fff8dc"/>
      </g>
    </> : <>
      <path d="M12 57C10 22 63 7 96 12c61 10 61 58 22 76C83 104 14 97 12 57" fill="#d5eade"/>
      <g transform="rotate(22 78 54)">
        <circle cx="78" cy="54" r="43" fill="#2466a1"/>
        <g stroke="#adddf7" strokeWidth="1.6">
          <ellipse cx="78" cy="54" rx="20" ry="43"/>
          <path d="M78 11v86M35 54h86M42 31q36 13 72 0M42 77q36-13 72 0"/>
        </g>
      </g>
      <path d="M38 49C-13 95 49 95 122 40" stroke="#f6ad37" strokeWidth="4"/>
      <g className="focus-plane">
        <path fill="#f2602c" d="M96 26 145 9l-21 40-5-19Z"/>
        <path fill="#ad381c" d="M119 30 145 9l-27 16-10 18Z"/>
      </g>
    </>}
  </svg>;
}

export function WorkshopMap() {
  return <svg className="workshop-map" viewBox="0 0 370 188" fill="none" aria-hidden="true">
    <g transform="rotate(-5 177 96)" strokeLinejoin="round">
      <path d="M18 150l23-122 94 19 85-24 105 27 17 122-110-29-104 25Z" fill="#fff8e3" stroke="#fffbf2" strokeWidth="12"/>
      <path d="M18 150 41 28l94 19-7 121Z" fill="#d8e7bb"/>
      <path d="m135 47 85-24 12 120-104 25Z" fill="#a4ccb8"/>
      <path d="m220 23 105 27 17 122-110-29Z" fill="#d1e2ae"/>
      <path d="m31 84 49-36 24 22 30-12 51 40-51-17-35 14-36-17-37 30Z" fill="#62a081"/>
      <path d="m126 123 46-59 10 17 18-24 26 36 25-17 43 43-63-13-39 16Z" fill="#417e75"/>
      <path d="m128 144-109-8 2-9 107 7 102-30 102-3 1 13-102 4Z" fill="#76b8d9"/>
      <path d="M61 119C111 57 117 156 166 136S162 69 208 82 243 133 282 95" stroke="#fffdf1" strokeWidth="9"/>
      <path className="workshop-trail" d="M61 119C111 57 117 156 166 136S162 69 208 82 243 133 282 95" stroke="#205980" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 8"/>
      <circle cx="61" cy="119" r="7" fill="#215784" stroke="#fffaeb" strokeWidth="4"/>
      <ellipse cx="282" cy="95" rx="15" ry="5" fill="#132c4655"/>
      <g className="workshop-pin">
        <path d="M282 94C267 77 251 62 251 42a31 31 0 1 1 62 0c0 20-16 35-31 52" fill="#f0552c"/>
        <circle cx="282" cy="42" r="12" fill="#fff8db"/>
      </g>
    </g>
  </svg>;
}
