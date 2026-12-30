// Shared by consulting, the homepage, and the machine-readable site overview.
export const consultingCopy = {
  zh: {
    home: {
      label: '个人咨询', heading: '我能帮你判断什么',
      body: '我主要做 AI 原生组织转型咨询，和你一起梳理引入 AI 后的工作与管理问题。我也提供产品市场策略（GTM）咨询，尤其是出海初期的选择。',
      link: '了解咨询内容',
    },
    page: {
      title: '咨询', headline: '团队用上 AI 后，\n工作该怎么安排？',
      opening: '我以个人名义提供付费咨询，和团队一起梳理哪些任务可以交给 AI、哪些决定需要人来做。也可以聊聊产品出海时怎样选市场、找客户。',
      audienceLabel: '适合谁', outcomeLabel: '你会得到什么', boundaryLabel: '服务范围', focusLabel: '主要咨询方向',
      relatedLink: '我管理 31 个 Agent 时遇到过什么',
      approachTitle: '咨询怎么开展',
      steps: [
        { title: '拿一件做过的事来看', body: '讲讲最近一次是怎么做的。谁提出需求，谁接手，中间在哪一步等得最久？' },
        { title: '找出需要人判断的地方', body: '把可以直接执行的步骤和需要做决定的步骤分开，看看现有的信息够不够，谁应该做最后的确认。' },
        { title: '确定先试哪件事', body: '先改一个环节。约定下一次要记录什么，比如等待时间、返工次数，或客户给出的反馈。' },
      ],
      contactTitle: '从一封邮件开始',
      contact: '简单介绍你的团队、已经做过的尝试，以及最想解决的问题。我们先确认我是否能帮上忙，再商定咨询内容、形式和费用。',
      otherTitle: '讲座、工作坊与走访交流',
      otherBody: '我也接受分享邀请，组织 AI 工作坊，陪海外团队走访中国的 AI 公司与社区。',
      otherLink: '了解讲座与交流',
    },
    directions: [
      { id: 'ai-organization', tag: 'AI 原生组织', navLabel: '组织与工作', title: 'AI 原生组织转型',
        question: '哪些事交给 AI，哪些决定由人做，结果由谁负责？',
        audience: '正在引入 AI 的传统企业，以及想从一开始就设计好人和智能助手如何协作的新团队。',
        outcome: '从一项具体工作入手，明确人和 AI 怎么分工、信息怎么传递、结果由谁检查，再选出值得先试的一处调整。',
        boundary: '我提供流程诊断和改进建议，不卖工具。系统开发和实施需另行安排。' },
      { id: 'gtm', tag: 'GTM', navLabel: '市场与出海', title: '把产品推向市场',
        question: '先卖给谁，去哪个市场，怎样找到第一批客户？',
        audience: '产品还在探索市场，或者准备出海，需要先确定目标市场和客户的团队。',
        outcome: '确定先进入哪个市场、服务哪一类客户，再明确怎么介绍产品、通过什么渠道接触他们，以及第一步怎么验证。',
        boundary: '咨询范围是早期市场判断与进入策略，不包含完整的海外运营和落地执行。' },
    ],
    contactPointer: { link: '看看咨询内容', after: '，也欢迎来信聊聊你遇到的问题。' },
  },
  en: {
    home: {
      label: 'Independent consulting', heading: 'Where I can help',
      body: 'My main focus is how teams organize and manage work with AI. I also advise on go-to-market strategy (GTM), particularly the early choices involved in entering overseas markets.',
      link: 'Explore consulting',
    },
    page: {
      title: 'Consulting', headline: 'AI is joining your team.\nHow should work change?',
      opening: 'I offer paid, independent consulting on how teams divide and manage work as they introduce AI. I also advise on go-to-market strategy (GTM), especially the choice of markets and customers when expanding overseas.',
      audienceLabel: 'Who it is for', outcomeLabel: 'What we work out', boundaryLabel: 'Scope', focusLabel: 'Primary focus',
      relatedLink: 'What I learned from managing 31 agents',
      approachTitle: 'How we work together',
      steps: [
        { title: 'Talk through your situation', body: 'What are you trying to do? What have you tried, and where are you getting stuck? That is where we start.' },
        { title: 'Examine the options', body: 'Break down the problem, compare possible approaches, and consider what each would require before choosing priorities.' },
        { title: 'Choose something to try', body: 'Agree on what is worth testing, how to start, and how to judge whether it helps. Be clear about the questions we cannot yet answer.' },
      ],
      contactTitle: 'Start with an email',
      contact: 'Tell me about your team, what you have tried, and the problem you want to solve. We can see whether I can help, then agree on the scope, format, and fee.',
      otherTitle: 'Talks, workshops, and visits',
      otherBody: 'I also speak at events, run AI workshops, and accompany overseas teams on visits to AI companies and communities in China.',
      otherLink: 'Explore talks and exchanges',
    },
    directions: [
      { id: 'ai-organization', tag: 'AI-native organizations', navLabel: 'Teams & work', title: 'Organizing work with AI',
        question: 'What can AI take on, which decisions stay with people, and who is responsible for the results?',
        audience: 'Established companies introducing AI, and new teams deciding how people and agents will work together from the start.',
        outcome: 'Start with a specific piece of work. Decide how people and AI share tasks, how information moves, and who checks the results, then choose one change worth trying first.',
        boundary: 'I review your workflow and recommend changes. I don’t sell tools. Development and rollout are separate.' },
      { id: 'gtm', tag: 'GTM', navLabel: 'Go to market', title: 'Taking a product to market',
        question: 'Who should you sell to first, in which market, and how will you reach them?',
        audience: 'Product teams still exploring their market or preparing to expand overseas, who need to choose their first customers and markets.',
        outcome: 'Choose an initial market and customer group, work out how to explain the product and reach those customers, and decide what to test first.',
        boundary: 'The scope is early market decisions and entry strategy. It does not include running a full overseas launch or ongoing operations.' },
    ],
    contactPointer: { link: 'Explore consulting', after: ', or email me about a problem you are working on.' },
  },
} as const;

export const consultingPracticeId = 'agent-speaking';
