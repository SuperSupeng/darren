export const stations = ['agents', 'products', 'towns', 'library', 'community', 'terrace'] as const;
export type Station = typeof stations[number];
export type View = Station | 'courtyard' | 'desk';

export function readView(hash: string): View {
  const name = hash.slice(1);
  if (name === 'work') return 'community';
  if (name === 'build') return 'products';
  if (name === 'notes') return 'library';
  if (name === 'courtyard') return name;
  return stations.find(id => id === name) ?? 'desk';
}

export const topics = ['division', 'feedback', 'visit', 'writing', 'consulting', 'other'] as const;
export type Topic = typeof topics[number];

export function deskCopy(zh: boolean) {
  const labels: Record<Station, string> = zh
    ? { agents: '试试人机分工', products: '拆一座木屋', towns: '逛像素小镇', library: '文章与播客', community: '项目现场', terrace: '给我写信' }
    : { agents: 'Work with AI', products: 'Lift the roof', towns: 'Pixel towns', library: 'Read & listen', community: 'Fieldwork', terrace: 'Write to me' };
  const topics: Record<Topic, [string, string]> = zh ? {
    division: ['人与 AI 的分工', '你实际在做哪件事？哪一步最占时间？'],
    feedback: ['产品体验会', '发来产品链接，想请哪类人试用？你最想观察他们怎么做？'],
    visit: ['社区走访', '打算什么时候去哪些城市？想认识谁，聊什么问题？'],
    writing: ['播客和写作', '哪段经历值得讲给别人听？可以附上作品链接。'],
    consulting: ['个人付费咨询', '介绍一下你的业务、试过的办法和眼下要做的决定。'],
    other: ['其他想法', '你在做什么？有什么想一起试试的？'],
  } : {
    division: ['Sharing work with AI', 'What are you working on? Which step takes the most time?'],
    feedback: ['Product testing session', 'Share a product link. Who should try it, and what would you like to observe?'],
    visit: ['Community visit', 'Which cities and dates? Who would you like to meet, and why?'],
    writing: ['Podcast or writing', 'What experience would you like to share? Feel free to include a link.'],
    consulting: ['Paid consultation', 'Describe your work, what you’ve tried and the decision you face.'],
    other: ['Something else', 'What are you working on? What could we try together?'],
  };
  const cases = zh ? [
    { title: '产品试用', tasks: ['整理用户反馈', '按问题归类，附上原话', '选出下次要改的功能', '向用户承诺上线日期'],
      risk: '产品优先级取决于团队能投入多少时间。先查排期，再给用户答复。', idea: '把反馈归类交给 AI，要求每条结论都附上用户原话，方便核对。' },
    { title: '线下活动', tasks: ['汇总报名需求', '按主题拟出议程', '确定嘉宾和预算', '发出正式邀请'],
      risk: '嘉宾档期、费用和邀请都需要有人负责。让 AI 先写好邀请信，由负责人确认后发出。', idea: '让 AI 从报名需求里找出反复出现的问题，先拟一份议程。' },
    { title: '播客访谈', tasks: ['给录音标注时间点', '整理访谈初稿', '确认哪些内容能公开', '发布并署名'],
      risk: '哪些话能引用，要和嘉宾确认。发布前再听一遍原话，尤其留意上下文是否完整。', idea: '让 AI 按话题标注时间点，顺着原声校对初稿，省去来回找录音的时间。' },
  ] : [
    { title: 'Product test', tasks: ['Sort anonymous notes', 'Group issues with quotes', 'Prioritize the next fix', 'Promise a release date'],
      risk: 'Check capacity and priorities with the team before promising a date.', idea: 'Ask AI to attach a user quote to every issue so you can spot-check the summary.' },
    { title: 'Meetup', tasks: ['Collate anonymous requests', 'Draft an agenda', 'Confirm speakers and budget', 'Send invitations'],
      risk: 'A person should confirm fees and availability before an invitation goes out.', idea: 'Ask AI to find recurring questions and draft an agenda around them.' },
    { title: 'Podcast', tasks: ['Timestamp the audio', 'Draft a transcript', 'Clear quotes with the guest', 'Publish under your name'],
      risk: 'Check the guest’s permission and listen to each quote in context before publishing.', idea: 'Ask AI to timestamp topics so you can check the draft against the recording.' },
  ];
  return { labels, topics, cases };
}

export function division(zh: boolean, scenario: number, ai: boolean[]) {
  const item = deskCopy(zh).cases[scenario];
  const rows = item.tasks.map((task, index) => task + ' → ' + (ai[index] ? 'AI' : zh ? '人' : 'You'));
  const summary = [item.title, ...rows].join('\n');
  const advice = ai[2] || ai[3] ? item.risk
    : !ai[0] || !ai[1] ? item.idea
    : zh ? '试跑一次，记下自己花在检查和返工上的时间。和亲手做一遍相比，真的省时间了吗？'
      : 'Run it once. Include review and rework in the time you measure. Did you actually save time?';
  const actions = item.tasks.filter((_,i) => ai[i]);
  const deliverable = (zh ? [
    '按问题列出用户原话、出现次数和待核实的地方。不要补写用户没有说过的话。',
    '说明每一项安排对应的报名需求。把未确认的嘉宾、费用和时间单独列出。',
    '标明时间点、说话人和原话。听不清的地方标出来，留给我核对。',
  ] : [
    'Keep quotes, counts and open questions together. Do not invent user comments.',
    'Match each suggestion to a participant request. Flag unconfirmed speakers, fees and dates.',
    'Include timestamps, speakers and original quotes. Flag any unclear audio for review.',
  ])[scenario];
  const brief = [summary, actions.length
    ? zh ? '请只处理标为 AI 的步骤。' + deliverable + '所有对外内容只写初稿，交给我确认。不要发送、发布或代表我做承诺。'
      : 'Only work on the steps marked AI. ' + deliverable + ' Drafts only. Do not send, publish, or make commitments for me.'
    : zh ? '这次由我自己完成。记录每一步用时，下次挑一件容易检查的事交给 AI 试试。'
      : 'I will time each step myself and choose one easy-to-review task for AI next time.',
  ].join('\n\n');
  return { ...item, summary, advice, brief };
}

export function draftLetter(zh: boolean, topic: Topic, message: string, context: string) {
  const subject = deskCopy(zh).topics[topic][0];
  const body = [zh ? '苏鹏，你好！' : 'Hi Darren,', context, message.trim()].filter(Boolean).join('\n\n');
  return { subject, body };
}
