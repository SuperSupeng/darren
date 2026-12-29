/** One source for the printed 3D pages and the readable mobile transcript. */
export const JOURNAL_SPREADS = [
  {
    title: { zh: '做过的事', en: 'Things I have made' },
    subtitle: '产品 · 社区 · 生活',
    lines: { zh: ['想去一座陌生的城市，', '我会先找当地的活动。', '后来就做了一份日历。'], en: ['Before visiting a new city,', 'I look for local gatherings.', 'So I built an event calendar.'] },
    note: ['留下一点', '过程'], items: ['起点', '尝试', '记录'], href: '/projects#product-workbench',
  },
  {
    title: { zh: '工作手记', en: 'Working notes' },
    subtitle: '人与 AI 一起工作',
    lines: { zh: ['31 个助手等我审批。', '我先放手让它们做', '做错了能改的事。'], en: ['31 agents waited for approval.', 'I let them start with tasks', 'we could undo.'] },
    note: ['让想法', '开始运转'], items: ['问题', '行动', '复盘'], href: '/blog/managing-31-ai-employees',
  },
  {
    title: { zh: '重新组织', en: 'Reorganizing' },
    subtitle: '留给下一次对话',
    lines: { zh: ['我想问每一位嘉宾，', '当 AI 加入团队，', '你还会亲自做什么？'], en: ['A question for each guest.', 'When AI joins your team,', 'what do you still do yourself.'] },
    note: ['为对话', '留一个位置'], items: ['倾听', '提问', '回应'], href: '/podcast',
  },
] as const;
