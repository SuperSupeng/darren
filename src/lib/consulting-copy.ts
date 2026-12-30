// Only these two services have public rates. Training is a minimum daily rate.
export const consultingFees = { individual: 1999, training: 20000 } as const;
const session = consultingFees.individual.toLocaleString('en-US');
const day = consultingFees.training.toLocaleString('en-US');

export const consultingPracticeId = 'agent-speaking';

export const consultingCopy = {
  zh: {
    page: {
      title: '咨询与顾问',
      description: '苏鹏（Darren Su）提供 AI 与组织创新、AI 产业应用与业务创新、产品与商业化咨询。了解个人专题咨询、企业内训、企业创新工作坊及长期顾问的合作方式与费用。',
      opening: '我为企业经营者、创业者及其团队提供咨询与顾问服务。',
      intro: '结合自己在软件研发、人工智能、开源社区及创业方面的实践经验，帮助企业探索 AI 时代的组织方式与商业机会，并通过实际行动验证这些机会的价值。',
      book: '预约咨询',
      fees: '合作方式与费用',
      focus: '咨询方向',
      formats: '合作方式',
      contactTitle: '开始一次交流',
      invitation: '如果你正在思考企业未来的发展，或是有一个希望深入讨论的问题，欢迎给我写信。',
      contact: '简单介绍一下你和你的企业、目前遇到的问题，以及希望通过这次合作获得什么。',
      reply: '我会在了解情况后，与你共同确定合适的合作方式。',
      together: '如果你正在寻找一位能够共同参与新产品或新业务孵化的伙伴，也欢迎进一步了解我的创业与业务合作方向。',
      ventures: '了解创业与业务合作',
    },
    directions: [
      {
        id: 'ai-organization', title: 'AI 与组织创新',
        question: '哪些事交给 AI，哪些决定由人做，结果由谁负责？',
        body: '探讨 AI 对企业组织结构、人才体系与管理方式的影响，重新设计业务流程，探索人与 AI Agent 共同协作的工作方式。',
      },
      {
        id: 'ai-applications', title: 'AI 产业应用与业务创新',
        body: '结合企业的行业特点、业务需求与已有资源，发现具有商业价值的 AI 应用场景，评估投入与收益，探索新的产品与业务机会。',
      },
      {
        id: 'gtm', title: '产品与商业化',
        body: '围绕产品定位、客户需求、商业模式及市场进入策略，帮助创业团队与企业开展早期市场验证与全球化探索。',
      },
    ],
    formats: [
      {
        id: 'individual', title: '专题咨询',
        body: '围绕一个具体的业务、产品或管理问题展开深入讨论，分析不同选择的利弊，明确下一步值得采取的行动。',
        price: `¥${session} / 60 分钟`,
        note: '线上一对一咨询，企业专项咨询另行商议。',
        action: '预约咨询',
      },
      {
        id: 'training', title: '企业内训',
        body: '结合企业所在行业及团队需求，围绕 AI 技术发展、产业实践、组织创新与未来工作方式等主题，提供定制化培训。',
        price: `¥${day} / 天起`, action: '邀请内训',
      },
      {
        id: 'innovation', title: '企业创新工作坊',
        body: '深入企业实际业务，与管理层及业务团队共同发现 AI 应用与业务创新机会，形成具体的项目验证方案与行动计划。',
        price: '按项目报价', action: '了解工作坊',
      },
      {
        id: 'advisory', title: '长期顾问',
        body: '持续参与企业在 AI 应用、组织创新及新业务探索过程中的重要讨论，通过定期交流、专题研讨与阶段性复盘，提供专业判断与决策建议。',
        price: '按季度或年度合作', action: '讨论顾问合作',
      },
    ],
    workshop: {
      title: '企业创新工作坊',
      question: '未来一年，企业有哪些值得投入的 AI 与业务创新机会？',
      intro: '我们将围绕这个问题，从企业自身的业务、客户、技术与产业积累出发，共同寻找答案。',
      process: '工作坊如何开展',
      steps: [
        { title: '前期调研', body: '了解企业的业务与发展目标，访谈管理层及关键业务负责人。' },
        { title: '现场工作坊', body: '通过 1–2 天的集中研讨，从业务效率、组织创新与业务增长三个维度，发现并评估潜在机会。' },
        { title: '方案设计', body: '确定优先探索的方向，明确验证方式、资源投入与预期成果。' },
        { title: '跟踪复盘', body: '30 天后进行一次复盘，根据实际进展与反馈，调整后续行动。' },
      ],
      results: '你将获得',
      deliverables: ['企业 AI 应用与业务创新机会地图', '重点机会评估与优先级建议', '核心项目验证方案', '90 天行动计划'],
      action: '讨论企业创新工作坊',
    },
  },
  en: {
    page: {
      title: 'Consulting & Advisory',
      description: 'Darren Su advises founders and companies on AI, organizational design and bringing products to market. Explore fees and options for consultations, training, innovation workshops and ongoing advice.',
      opening: 'I advise business owners, founders and their teams.',
      intro: 'Drawing on my experience in software engineering, AI, open source and entrepreneurship, I help companies rethink how they work and test new business ideas as AI changes what’s possible.',
      book: 'Request a consultation',
      fees: 'Options and fees',
      focus: 'Areas of expertise',
      formats: 'Ways to work together',
      contactTitle: 'Get in touch',
      invitation: 'If you’re thinking about the future of your business or have a specific question you’d like to explore, I’d love to hear from you.',
      contact: 'Tell me a little about yourself and your company, the problem you’re facing and what you’d like to achieve.',
      reply: 'Once I understand your situation, we can decide how best to work together.',
      together: 'Looking for a partner to build a new product or venture with you? I’m also open to getting involved in the early stages of a business.',
      ventures: 'Explore venture partnerships',
    },
    directions: [
      {
        id: 'ai-organization', title: 'AI and organizational design',
        question: 'What can AI take on, which decisions stay with people, and who is responsible for the results?',
        body: 'Explore how AI changes the way you structure teams, develop talent and manage work. Redesign workflows so people and AI agents can work together.',
      },
      {
        id: 'ai-applications', title: 'AI in business and industry',
        body: 'Look at your industry, business needs and resources to find practical uses for AI. Weigh the costs and benefits, and explore opportunities for new products and services.',
      },
      {
        id: 'gtm', title: 'Product and go-to-market strategy',
        body: 'Identify what customers need, position your product and test your business model. Decide how to reach your first customers or enter a new market abroad.',
      },
    ],
    formats: [
      {
        id: 'individual', title: 'One-on-one consultation',
        body: 'We’ll explore a specific business, product or management question, weigh the trade-offs and decide what to do next.',
        price: `CNY ${session} / 60 minutes`,
        note: 'For individuals meeting online. Corporate consultations are quoted separately.',
        action: 'Request a consultation',
      },
      {
        id: 'training', title: 'In-house training',
        body: 'I tailor sessions to your industry and team, covering advances in AI, examples from the field, organizational change and the future of work.',
        price: `From CNY ${day} / day`, action: 'Request training',
      },
      {
        id: 'innovation', title: 'Innovation workshop',
        body: 'I work with leaders and frontline teams to find opportunities for AI and new business ideas, then design a pilot and an action plan.',
        price: 'Quoted per project', action: 'Explore the workshop',
      },
      {
        id: 'advisory', title: 'Ongoing advisory',
        body: 'Through regular conversations, focused working sessions and progress reviews, I help you make decisions about adopting AI, changing how your teams work and developing new ventures.',
        price: 'Quarterly or annual', action: 'Discuss advisory work',
      },
    ],
    workshop: {
      title: 'AI & Business Innovation Workshop',
      question: 'Where should your company invest in AI and new business opportunities over the next year?',
      intro: 'We’ll start with your business, customers, technology and industry expertise to work out which opportunities are worth pursuing.',
      process: 'How the workshop works',
      steps: [
        { title: 'Research and interviews', body: 'I interview senior leaders and key business owners to understand your operations and goals.' },
        { title: 'On-site workshop', body: 'Over one or two days, we identify and assess ways to improve efficiency, rethink how teams work and grow the business.' },
        { title: 'Pilot design', body: 'We choose what to test first, how to test it, which resources to commit and what results to look for.' },
        { title: 'Follow-up review', body: 'After 30 days, we review progress and adjust the next steps based on what the team has learned.' },
      ],
      results: 'What you’ll take away',
      deliverables: ['A map of opportunities for AI and business innovation', 'An assessment of the most promising ideas and recommended priorities', 'A pilot plan for the priority project', 'A 90-day action plan'],
      action: 'Discuss a workshop',
    },
  },
} as const;
