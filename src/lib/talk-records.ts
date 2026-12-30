// Public programmes and recaps. Descriptions summarize the discussion, not verbatim titles.
export const talkRecords = [
  {
    date: '2026-03',
    zh: [
      '上海市杨浦区政府',
      '专题讲座',
      '开源社区如何培养 AI 人才？我和 Datawhale 创始人范晶晶一起，分享了开源学习和 Agent 应用的案例。',
    ],
    en: [
      'Yangpu District Government, Shanghai',
      'Joint lecture',
      'Datawhale founder Fan Jingjing and I discussed how open-source communities train AI practitioners and where teams are using agents.',
    ],
    sources: [
      {
        zh: '杨浦区政府报道',
        en: 'Government report',
        href: 'https://www.shyp.gov.cn/shypq/xwzx-ypyw/20260320/502001.html',
      },
    ],
  },
  {
    date: '2026-03',
    zh: [
      '大连理工大学 · 创业沙龙',
      '嘉宾分享',
      'OpenClaw 能接手哪些日常工作？这场沙龙从具体用法谈到授权时需要留意的风险。',
    ],
    en: [
      'Dalian University of Technology',
      'Entrepreneurship salon',
      'We explored everyday uses of OpenClaw and the risks to consider before giving an agent access to your tools.',
    ],
    sources: [
      { zh: '大连理工大学报道', en: 'University report', href: 'https://xygzc.dlut.edu.cn/info/1012/18289.htm' },
    ],
  },
  {
    date: '2026-02',
    zh: [
      '新加坡 · One Person Company Meetup',
      '开场分享',
      '一个人经营一家公司，怎么用 AI 做出有人愿意付费的产品？我在新加坡和独立开发者、创业者聊了这个问题。',
    ],
    en: [
      'One Person Company Meetup, Singapore',
      'Opening talk',
      'I joined founders and independent developers to discuss how a solo business can turn its work with AI into something customers will pay for.',
    ],
    sources: [{ zh: 'WAVE 活动议程', en: 'WAVE programme', href: 'https://luma.com/7pon4c8a' }],
  },
  {
    date: '2024',
    zh: [
      '文兰书院 · 第 102 期讲座',
      '公益讲座',
      '给小学生讲 AI，我从孩子们每天都能碰到的例子讲起，和他们讨论怎样用 AI 帮自己学习。',
    ],
    en: [
      'Wenlan Academy',
      'Volunteer talk',
      'For a class of primary school students, I started with examples from everyday life and asked how AI could help them learn.',
    ],
    sources: [{ zh: '我写的讲座回顾', en: 'My account of the class', href: 'https://hub.baai.ac.cn/view/42080' }],
  },
  {
    date: '2024-04',
    zh: [
      'QCon 全球软件开发大会 · 北京',
      '分论坛主持、演讲',
      '我主持了 RAG 与向量数据库分论坛，也分享了把检索增强生成用到实际业务时遇到的问题。',
    ],
    en: [
      'QCon Beijing',
      'Track host and speaker',
      'I hosted the track on retrieval-augmented generation (RAG) and vector databases and spoke about the challenges of using RAG in production.',
    ],
    sources: [
      {
        zh: 'QCon 议程',
        en: 'QCon programme',
        href: 'https://b.geekbang.org/mall/events/qcon/2024/beijing/presentation/5940',
      },
      { zh: '分论坛回顾', en: 'Track recap', href: 'https://www.modb.pro/db/1783687580697038848' },
    ],
  },
] as const;
