export type Zone = 'overview' | 'agents' | 'products' | 'library' | 'community' | 'terrace';
export type Quality = 'auto' | 'low' | 'high';
export type Point = [number, number, number];

export const VIEWS: Record<Zone, { target: Point; offset: Point }> = {
  overview: { target: [-3.45, 2.95, 1.7], offset: [-9, 5.19, 40] },
  agents: { target: [-.65, 1, -5.24], offset: [2.35, 3.45, 1.86] },
  products: { target: [8.35, 1.14, -2.45], offset: [-1.2, 2.25, 4.05] },
  library: { target: [-8.75, .92, -2.15], offset: [1.4, 3.15, 3.25] },
  community: { target: [.25, 1.74, -10.45], offset: [.38, 1.4, 5.95] },
  terrace: { target: [8.65, .78, 8.9], offset: [.9, 2.3, 3.1] },
};

export const LIMITS = { minDistance: 3.5, maxDistance: 76, minPolar: .24, maxPolar: Math.PI / 2 - .08 };

export function pixelRatio(quality: Quality, deviceRatio: number, compact: boolean) {
  return Math.min(deviceRatio, quality === 'low' ? 1 : quality === 'high' ? 2 : compact ? 1.25 : 1.5);
}

export const zones: Zone[] = ['overview', 'agents', 'products', 'library', 'community', 'terrace'];

export function getCopy(zh: boolean) {
  return {
    labels: zh
      ? { overview: '全景', agents: 'Agent 工作台', products: '产品实验室', library: '书房与播客', community: '社区足迹', terrace: '山间会客厅' }
      : { overview: 'Overview', agents: 'Agent desk', products: 'Product lab', library: 'Writing & audio', community: 'Community', terrace: 'The terrace' },
    details: {
      agents: { title: zh ? '谁来做最后的决定？' : 'Who gets the final say?', body: zh ? '31 个 Agent 开始干活以后，最忙的人反而是我。选一件工作，你会怎么分？' : 'With 31 agents at work, I became the bottleneck. How would you split a job?', action: zh ? '试试和 AI 分工' : 'Try the exercise' },
      products: { title: zh ? '从一座木屋开始' : 'Start with a timber frame', body: zh ? '抬起屋顶，看看梁和柱怎样相接。回到书桌，还能试试我做的古建筑原型「观木」。' : 'Lift the roof to inspect the posts and beams. At the desk, try my interactive architecture project Guanmu.', action: zh ? '去书桌拆木构' : 'Take the frame apart' },
      library: { title: zh ? '经验能教给 AI 吗？' : 'Can AI learn experience?', body: zh ? '一个人做了十年的工作，哪些判断能说清楚？我把这些问题写进文章，也带进播客《重新组织》。' : 'Which decisions can an expert explain after a decade on the job? I explore this in my essays and podcast.', action: zh ? '读文章，订阅播客' : 'Read or subscribe' },
      community: { title: zh ? '一次见面怎么安排？' : 'Who should be in the room?', body: zh ? '带海外团队走访中国社区，帮创始人听到开发者的第一轮反馈。这是两次很不同的见面。' : 'Two visits with different aims. One team wanted to understand local communities, the other needed developer feedback.', action: zh ? '看两次活动的现场' : 'See both projects' },
      terrace: { title: zh ? '想一起做什么？' : 'What could we try together?', body: zh ? '如果你有一款想请人试用的产品，或者打算带团队来中国走访，可以直接写信给我。' : 'Tell me about a product you want people to try or a visit to China you’re planning.', action: zh ? '给我写信' : 'Write to me' },
    },
  };
}
