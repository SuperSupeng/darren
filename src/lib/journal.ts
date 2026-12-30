import type { Locale } from '@/i18n/config';
import type { BlogPost } from './blog';

export const journalTopics = {
  people: { zh: 'AI 时代的人与组织', en: 'People, AI & organizations' },
  ventures: { zh: '创业与商业', en: 'Startups & business' },
  field: { zh: '走访与观察', en: 'Field notes' },
  tech: { zh: '技术笔记', en: 'Technical notes' },
  life: { zh: '生活与思考', en: 'Life & reflections' },
} as const;

export type JournalTopic = keyof typeof journalTopics;
type Note = { topic: JournalTopic; zh: string; en?: string; related: string };
export const featureSlugs = {
  lead: 'managing-31-ai-employees',
  short: 'machine-time-native',
  field: 'superai-china-ecosystem-visit',
  venture: 'turning-expertise-into-an-asset',
} as const;

// Use stable slugs rather than publication order. New posts still appear before editing their blurbs.
const notes: Readonly<Partial<Record<string, Note>>> = {
  'machine-time-native': {
    topic: 'people',
    zh: '让 AI 安排一个项目，它把需求调研放在第一周，开发排到第三周。明明几个小时就能做出初版，为什么还要等上几个星期？',
    en: 'I asked an agent to plan a project. It put research in week one and development in week three. If a first draft takes a few hours, what are we waiting for?',
    related: 'managing-31-ai-employees',
  },
  'tiandao-and-diamond-sutra': {
    topic: 'life',
    zh: '重读《天道》里王庙村的故事，我又想起《金刚经》。一个人想把事情做好，又该怎样看待自己对结果的执着？',
    related: 'zongtong-temple-retreat',
  },
  'changzhi-small-city-ai': {
    topic: 'field',
    zh: '在长治，当地的朋友和我聊起了产业和文旅。我们讨论得最多的，是怎样让懂技术的人有机会接触到家乡企业的实际需求。',
    en: 'In Changzhi we talked about local industry and tourism. How do you get people with technical skills in the same room as the businesses that need them?',
    related: 'jindongnan-travel-notes',
  },
  'jindongnan-travel-notes': {
    topic: 'life',
    zh: '沿着长治、晋城和南太行走了一趟。记下路上的古建筑、山水，还有一路吃到的山西美食。',
    related: 'changzhi-small-city-ai',
  },
  'turning-expertise-into-an-asset': {
    topic: 'ventures',
    zh: '一位顾问能很快看出一家公司的问题，却未必说得清自己是怎么判断的。我和跃向 CEO 白双聊了聊，怎样把这样的经验做成产品。',
    en: 'A consultant can often spot a problem in minutes. Explaining how they spotted it can take much longer. I asked Leapility CEO Bai Shuang what it takes to turn that judgment into a product.',
    related: 'why-i-started-agi-villa',
  },
  'managing-31-ai-employees': {
    topic: 'people',
    zh: '有一段时间，我开始主动让 AI 少做一些事。发一篇文章、调整一次策略、试一个新平台，都得等我点头。我开始琢磨，哪些事真的需要我来决定？',
    en: 'At one point I started asking my agents to do less. Every new post, change in strategy and experiment on a new platform needed my approval. Which decisions really needed to be mine?',
    related: 'machine-time-native',
  },
  'zongtong-temple-retreat': {
    topic: 'life',
    zh: '春节期间，我在泰北的宗通寺住了几天。后来常常想起的，是阿尼师父、台风里的鸽子，还有寺院里的狗。',
    en: 'I spent part of the Lunar New Year at Zongtong Temple in northern Thailand. I still think about the nun I met there, the pigeons in the storm and the dogs on the temple grounds.',
    related: 'tiandao-and-diamond-sutra',
  },
  'superai-china-ecosystem-visit': {
    topic: 'field',
    zh: '一年一度的科技大会结束后，海外团队怎样才能和中国的开发者保持联系？一路上，我们反复聊到这个问题。',
    en: 'How do teams abroad stay in touch with developers in China once the annual conference ends? The question kept coming up as we traveled.',
    related: 'changzhi-small-city-ai',
  },
  '2025-year-in-review': {
    topic: 'life',
    zh: '回顾这一年和伙伴们一起创业、做社区、参与公益的经历，也谈谈我对内心安定的理解。',
    en: 'A year of building a business, organizing a community and volunteering with friends got me thinking about what it means to feel settled.',
    related: 'why-i-started-agi-villa',
  },
  'why-i-started-agi-villa': {
    topic: 'ventures',
    zh: '为什么我和 Monica 决定从一个社区开始创业？写在 AGI Villa 刚刚起步的时候。',
    en: 'Why did Monica and I start with a community when we decided to build a company together? Here’s what we had in mind in the early days of AGI Villa.',
    related: 'turning-expertise-into-an-asset',
  },
  'how-ai-memory-works': {
    topic: 'tech',
    zh: '一段对话结束后，AI 应该记住什么？从 Mem0 的实现出发，看一条记忆如何被提取、保存，再在需要时被找到。',
    en: 'What should AI remember when a conversation ends? I follow a memory through Mem0, from the moment it gets saved to the moment it becomes useful again.',
    related: 'rag-from-demo-to-production',
  },
  'myscaledb-vector-database-dialogue': {
    topic: 'tech',
    zh: '与 MyScale 联合创始人兼 CTO 汤林鹏聊向量数据库的前景，也聊一个技术团队如何面对开源和商业化的选择。',
    en: 'I spoke with MyScale co-founder and CTO Linpeng Tang about the future of vector databases and what it takes to build a business around open source.',
    related: 'rag-from-demo-to-production',
  },
  'ai-for-good-youth-classes': {
    topic: 'field',
    zh: '从朋友牵线到六次授课，我记录了 Datawhale 与铺路石、久牵一起为青少年开设 AI 公益课程的过程。',
    en: 'It started with an introduction from a friend. Here’s how Datawhale, Stepping Stones and Jiuqian put together six AI classes for young people.',
    related: 'changzhi-small-city-ai',
  },
  'rag-from-demo-to-production': {
    topic: 'tech',
    zh: '一个 RAG 系统在演示里答得很好，换到真实业务里会遇到哪些问题？这篇论文导读从四类不同的提问谈起。',
    en: 'Why does a RAG system that demos well struggle in production? This reading guide starts with four different kinds of questions.',
    related: 'how-ai-memory-works',
  },
};

export type JournalEntry = Pick<BlogPost, 'slug' | 'title' | 'date' | 'readingTime'> & {
  topic: JournalTopic;
  summary: string;
  related?: Pick<BlogPost, 'slug' | 'title'>;
  year: string;
  dateLabel: string;
};

function fallbackTopic(post: BlogPost): JournalTopic {
  if (post.series === 'people-and-orgs') return 'people';
  if (post.series === 'china-ai-on-the-ground' || post.section === 'field-notes') return 'field';
  if (post.series === 'practice') return 'life';
  return 'tech';
}

export function journalEntries(posts: BlogPost[], locale: Locale): JournalEntry[] {
  const bySlug = new Map(posts.map((post) => [post.slug, post]));
  return posts.map((post) => {
    const { slug, title, readingTime, date, archiveYear, dateNote } = post;
    const note = notes[slug];
    const topic = note?.topic ?? fallbackTopic(post);
    const year = date?.slice(0, 4) ?? archiveYear ?? (locale === 'zh' ? '其他文章' : 'Other writing');
    const label = dateNote?.replace(/^\d{4}\s*(?:年(?!度))?\s*/, '') || (locale === 'zh' ? '旧文' : 'Archive');
    const related =
      (note && bySlug.get(note.related)) ||
      posts.find((item) => item.slug !== slug && notes[item.slug]?.topic === topic);
    return {
      slug,
      title,
      date,
      readingTime,
      year,
      topic,
      dateLabel: date ? date.slice(5).replace('-', '.') : label,
      summary: note?.[locale] ?? post.description,
      related: related ? { slug: related.slug, title: related.title } : undefined,
    };
  });
}
