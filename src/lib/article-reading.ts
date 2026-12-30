export type ReadingSection = { id: string; title: string };

// Some archived posts include a hand-written index. Keep it in RSS and Markdown.
// Replace only an intact list of section links on pages that provide a reading rail.
export function articleBody(source: string) {
  const body = source.replace(/\r\n/g, '\n');
  const match = /^(?:\*\*目录\*\*|\*\*Contents\*\*)\n\n(?:- \[[^\n]+\]\(#[^)\n]+\)\n){2,}(?:\n?---\n)?/m.exec(
    body,
  );
  if (!match || /^(?:~~~|`{3})/m.test(body.slice(0, match.index))) return body;
  if ((body.match(/^##\s+.+/gm) || []).length < 2) return body;
  return body.slice(0, match.index) + body.slice(match.index + match[0].length);
}

export function readingPosition(top: number, height: number, viewport: number, offsets: number[], inset: number) {
  const length = height - Math.max(0, viewport - inset);
  const ratio = length <= 0 ? Number(top + height <= viewport) : Math.min(1, Math.max(0, (inset - top) / length));
  let active = -1;
  for (let i = 0; i < offsets.length; i++) {
    if (ratio < 1 && offsets[i] > inset - top + 12) break;
    active = i;
  }
  return { active, percent: Math.round(ratio * 100) };
}

const destinations: Record<string, [string, string, string]> = {
  'managing-31-ai-employees': [
    '/studio#agents',
    '动手试试，给自己和 AI 分一次工',
    'Try dividing a task between you and an agent',
  ],
  'machine-time-native': [
    '/consulting#ai-organization',
    '和我讨论团队里的 AI 分工',
    'Talk through how your team uses AI',
  ],
  'superai-china-ecosystem-visit': [
    '/work/superai-china',
    '这次走访是怎样安排的',
    'How we planned the SuperAI visit',
  ],
  'turning-expertise-into-an-asset': [
    '/consulting#gtm',
    '和我讨论产品定位与商业化',
    'Discuss your product and its market',
  ],
  'why-i-started-agi-villa': ['/collaborate', '一起孵化一项新业务', 'Build a new venture together'],
  'jindongnan-travel-notes': [
    '/studio#products',
    '在工作室里拆一座木构建筑',
    'Take apart a timber pavilion in the studio',
  ],
  'rag-from-demo-to-production': ['/services#talks', '我在 QCon 分享的 RAG 实践', 'My QCon talk on RAG'],
};
export function articleDestination(slug: string, zh: boolean) {
  const row = Object.hasOwn(destinations, slug) ? destinations[slug] : undefined;
  return row && { href: row[0], title: row[zh ? 1 : 2] };
}
