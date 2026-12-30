import { getPortfolio } from './index';
import { getSiteContent } from '../siteContent';
import { getWorkCaseDate } from '../experience-archive';

import { type Town, type Entry, type ProductId, productIds, townIds } from './directory-types';
export { productIds, townIds, type Entry } from './directory-types';
const partner = { zh: '周莫', en: 'Rainy Zhou' };
const related: Record<string, string> = {
  globaltechevents: 'agent-speaking',
  'agent-speaking': 'globaltechevents',
  aisleping: 'mushenzhen',
  mushenzhen: 'poptown',
  poptown: 'aisleping',
  'aix-creation-festival': 'datawhale-city-ecosystem',
  'datawhale-city-ecosystem': 'aix-creation-festival',
  'datawhale-aix-events': 'aix-creation-festival',
  'rumata-workshop': 'superai-china',
  'superai-china': 'rumata-workshop',
};
const groupForCase: Record<string, Entry['group']> = {
  'agent-speaking': 'organizations',
  'aix-creation-festival': 'organizations',
  'datawhale-city-ecosystem': 'organizations',
  'rumata-workshop': 'global',
  'superai-china': 'global',
};
type ProductStory = Pick<
  Entry,
  'text' | 'result' | 'intro' | 'role' | 'alt' | 'action' | 'width' | 'height' | 'name'
>;
type TownStory = ProductStory &
  Required<Pick<Entry, 'theme' | 'label' | 'url' | 'date' | 'byline'>> &
  Pick<Entry, 'collaborator' | 'photo'>;
function towns(zh: boolean): Record<Town, TownStory> {
  const maker = zh ? '与周莫共同创作' : 'Co-created with Rainy Zhou';
  const collaborator = zh ? partner.zh : partner.en;
  return {
    aisleping: {
      label: zh ? '逛见 · CES 2027' : 'CES 2027',
      name: zh ? '逛见 AislePing' : 'AislePing · CES 2027',
      theme: zh ? '线上逛展' : 'Virtual expo',
      role: maker,
      collaborator,
      date: zh ? '独立逛展指南' : 'Independent guide',
      byline: zh ? maker + ' · 独立逛展指南' : maker + ' · Independent guide',
      action: zh ? '进镇逛展' : 'Explore the expo',
      url: 'https://ces.darren-su.com/e/ces-2027/welcome?lang=' + (zh ? 'zh' : 'en'),
      width: 1248,
      height: 780,
      alt: zh ? '逛见小镇的拉斯维加斯展馆与码头' : 'AislePing’s pixel skyline and Las Vegas convention center',
      photo: '/images/towns/aisleping-plaza.webp',
      intro: zh
        ? '逛展最有意思的，往往是计划之外的发现。我和周莫把 CES 的展商和产品放进一座像素小镇，让没去拉斯维加斯的人也能沿街逛展。'
        : 'The best part of a trade show is often the booth you didn’t plan to visit. Rainy and I built a pixel town where you can explore CES exhibitors and products from anywhere.',
      text: zh
        ? [
            '去一场展会，我会提前列好想看的公司。但有时，走去下一个展位的路上，偶然碰到的小团队和新产品，反而让我停留得最久。',
            '我和周莫一起做了「逛见」。你可以带着展商名或展位号去找一家公司，也可以在小镇里随意逛逛，走进一家从来没听过的店，看看他们做了什么。',
          ]
        : [
            'I go to a trade show with a list of companies to visit. Sometimes I spend the most time with a small team I happen to meet on the way to my next appointment.',
            'Rainy Zhou and I wanted people outside Las Vegas to have that experience too. You can look up a company or booth number, or wander through the town and discover a product you’d never heard of.',
          ],
      result: zh
        ? '逛见是独立的 CES 2027 逛展指南。小镇街道用于线上探索，现场位置以展会官方地图为准。'
        : 'AislePing is an independent guide to CES 2027. The town is for online exploration. For directions on site, use the official event map.',
    },
    mushenzhen: {
      label: 'muShenzhen',
      name: 'muShenzhen AI Town',
      theme: zh ? '活动社区' : 'Community',
      role: maker,
      collaborator,
      date: zh ? '深圳 · 2026 年 12 月' : 'Shenzhen · December 2026',
      byline: maker + (zh ? ' · 深圳' : ' · Shenzhen'),
      action: zh ? '逛活动小镇' : 'Visit the town',
      url: 'https://musz.matchpoint.careers/',
      width: 720,
      height: 720,
      alt: zh
        ? 'muShenzhen 小镇里的互动展位与机器人广场'
        : 'The robot square and project booths in muShenzhen AI Town',
      intro: zh
        ? '在活动现场试过一个好玩的产品，回家后却忘了它叫什么。我们给 muShenzhen 的项目留了线上展位，散场后依然能试用产品、找到作者。'
        : 'Ever tried a great demo at an event and forgotten its name by the time you got home? We gave muShenzhen projects a place where visitors could try them again and find their makers.',
      text: zh
        ? [
            '一场活动结束后，想再找当时聊过的那位开发者，往往只记得他做的东西。',
            '在 muShenzhen AI Town 里，开发者可以摆摊展示自己的项目。你可以从产品找到作者，也可以去组队区看看，谁正在找一个像你这样的伙伴。',
          ]
        : [
            'After an event, I sometimes remember a project more clearly than the name of the person who showed it to me.',
            'In muShenzhen AI Town, developers can set up booths to share their work. Visitors can trace a product back to its maker or see who is looking for a teammate.',
          ],
      result: zh
        ? '访客可以先逛展位、试用产品。摆摊和私信需要登录。'
        : 'Guests can browse booths and try demos. Sign in to open a booth or send a private message.',
    },
    poptown: {
      label: zh ? '泡泡镇' : 'PopTown',
      name: zh ? 'PopTown 泡泡镇' : 'PopTown',
      theme: zh ? '日常社交' : 'Social play',
      role: zh ? '产品创作' : 'Product creator',
      date: zh ? '多人像素小镇' : 'Multiplayer pixel town',
      byline: zh ? '多人像素小镇' : 'Multiplayer pixel town',
      action: zh ? '去泡泡镇' : 'Visit PopTown',
      url: 'https://poptown.darren-su.com/town?lang=' + (zh ? 'zh' : 'en'),
      width: 1370,
      height: 771,
      alt: zh ? '泡泡镇的海湾、商店与码头' : 'PopTown’s waterfront shops and pier',
      photo: '/images/towns/poptown-map.webp',
      intro: zh
        ? '你在陶艺馆捏了一只杯子，把一封信藏在杯底。也许明天，有人在咖啡馆挑中了这只杯子，正好读到你写下的话。'
        : 'You shape a cup in the pottery studio and tuck a note inside. Tomorrow someone might pick that cup at the café and read your words.',
      text: zh
        ? [
            '我想试试，两个从来没有同时在线的人，能不能在一座小镇里一起完成一件作品？',
            '在陶艺馆捏一只杯子，给陌生人写一封杯底信，再把杯子送到咖啡馆。后来的人挑中它、点一杯咖啡，便能读到你的来信，还可以为你画一朵拉花。',
          ]
        : [
            'Can two people make something together without ever being online at the same time? I built a little town to try it.',
            'Shape a cup at the pottery studio, hide a note in it and send it to the café. Someone else can choose the cup, order a coffee and read your note. They can even draw a little latte art for you.',
          ],
      result: zh
        ? '在「小镇接力」里，试试「藏一封杯底信」。'
        : 'Visit the pottery studio to leave a note for a stranger.',
    },
  };
}
function stories(zh: boolean): Record<Exclude<ProductId, Town>, ProductStory> {
  return {
    globaltechevents: {
      name: 'GlobalTechEvents',
      role: zh ? '独立产品' : 'Independent project',
      action: zh ? '访问产品' : 'Visit site',
      width: 2880,
      height: 1638,
      alt: zh ? 'GlobalTechEvents 全球科技活动索引首页' : 'The GlobalTechEvents conference directory',
      intro: zh
        ? '每次出国前，我都会先查查当地有哪些值得参加的科技活动。为了方便自己安排行程，我做了这个网站。后来，我把它的日常运营交给了 AI。'
        : 'Before traveling abroad, I look for local tech events worth attending. I built this site to plan my trips. Later, I handed its daily operations over to AI agents.',
      text: zh
        ? [
            '做完这个网站，我想试试，如果我不再逐条跟进，AI 能独立运营它多久？',
            '2026 年 3 月 8 日，我把活动信息的采集、筛选、整理与发布都交给了 AI Agent。那段时间，我也在尝试让 31 个 Agent 分担研究、产品开发和日常运营。',
          ]
        : [
            'Once the site was up, I wanted to find out how long AI agents could keep it running without me reviewing every listing.',
            'On March 8, 2026, I handed over the daily work of finding, filtering, organizing and publishing events. This was one part of a broader experiment with 31 agents working across research, product development and operations.',
          ],
      result: zh
        ? '到 4 月写下这次实验时，网站已经在没有我日常介入的情况下运转了一个多月。'
        : 'By the time I wrote about it in April, the site had run for more than a month without my daily involvement.',
    },
    guanmu: {
      name: zh ? '观木' : 'Guanmu · 观木',
      role: zh ? '交互作品' : 'Interactive study',
      action: zh ? '体验观木' : 'Explore Guanmu',
      width: 1600,
      height: 1000,
      alt: zh ? '山西平顺大云院弥陀殿' : 'Amitabha Hall at Dayun Temple, Shanxi',
      intro: zh
        ? '站在大殿里抬头看，很难看清屋檐下的木构件是怎么连在一起的。在「观木」里，你可以拆开山西大云院弥陀殿的三维模型，仔细看看每个构件。'
        : 'From the floor of a temple, it’s hard to see how the timbers under the eaves fit together. In Guanmu, you can take apart a 3D model of Amitabha Hall and examine each piece.',
      text: zh
        ? [
            '许多古建筑的木构件都在高处。即使拍下照片，也很难看清一根木头与另一根木头是怎样相接的。',
            '我选了山西平顺大云院的弥陀殿，尝试把游览和观察建筑的过程带进网页。你可以旋转、拆解三维模型，再对照实景照片，找到每个构件原来的位置。',
          ]
        : [
            'I’ve always wanted a closer look at how traditional Chinese timber buildings fit together. A photo taken from the ground only reveals so much.',
            'I started with Amitabha Hall in Pingshun, Shanxi. Rotate the model, pull the structure apart and compare the pieces with photographs to see where each one belongs.',
          ],
      result: zh
        ? '第一座可以拆开看的古建筑，平顺大云院弥陀殿。'
        : 'The first building in the collection is Amitabha Hall at Dayun Temple.',
    },
    'datawhale-aix-events': {
      name: 'Datawhale AI+X Events',
      role: zh ? '社区共建' : 'Community project',
      action: zh ? '查看活动' : 'Find events',
      width: 1200,
      height: 630,
      alt: zh ? 'Datawhale AI+X 活动日历' : 'Datawhale AI+X community calendar',
      intro: zh
        ? '由社区共同维护的 AI 活动日历，在这里查找、发布和订阅本地活动。'
        : 'A community calendar for finding, posting and following local AI events.',
      text: zh
        ? [
            '各地的 AI 活动散落在社群、公众号和报名平台里。我们做了一份由社区共同维护的活动日历。',
            '学习者可以查找和订阅本地的技术交流、工作坊与黑客松，组织者也可以直接提交自己的活动。',
          ]
        : [
            'It takes time to track down events scattered across group chats, newsletters and registration platforms. We created a shared calendar that the community maintains together.',
            'Find meetups, workshops and hackathons near you, subscribe to local events or submit one you’re organizing.',
          ],
      result: zh ? '从一份活动日历，找到身边的技术社区。' : 'Find your local tech community through its events.',
    },
  };
}

export function getDirectory(locale: string): Entry[] {
  const zh = locale === 'zh';
  const products = getSiteContent(locale).products.items;
  const townsAndProducts = { ...stories(zh), ...towns(zh) };
  const personal: Entry[] = productIds.map((id) => {
    const story = townsAndProducts[id];
    const original = products.find((p) => p.id === id);
    return {
      id,
      group: 'products',
      ...story,
      path: '/projects/' + id,
      related: related[id],
      image: original?.image ?? '/images/towns/' + id + '.webp',
      url: 'url' in story ? story.url : original?.url,
      date: 'date' in story ? story.date : (original?.status ?? ''),
    };
  });
  const cases: Entry[] = getPortfolio(locale).work.map((w) => {
    const entry: Entry = {
      id: w.id,
      name: w.title,
      role: w.role,
      date: getWorkCaseDate(w.id, locale) ?? w.year,
      group: groupForCase[w.id] ?? 'developers',
      image: w.image!,
      alt: w.imageAlt ?? w.title,
      path: '/work/' + w.id,
      action: zh ? '查看完整案例' : 'Read case study',
      intro: w.heroSummary ?? w.summary,
      text: [w.summary, w.caseStudy.reflection],
      result: w.result,
      related: related[w.id],
    };
    if (w.id === 'aix-creation-festival') {
      entry.intro = zh
        ? '在 Datawhale，我发起了全国 40 城同期举办的 AI+X 创造节。我们一起确定主题，把每一场活动的策划交给当地的组织者。'
        : 'I started the AI+X Creation Festival at Datawhale. Organizers across 40 cities agreed on a shared theme, then each designed an event for their own community.';
      entry.text = zh
        ? [
            '我在 Datawhale 做城市生态时，一直希望生活在不同城市的学习者，都能在本地找到一起做项目的伙伴。',
            '我发起了 AI+X 创造节，和各地组织者确定共同的方向与时间。具体邀请哪些人、讨论哪些问题、用什么方式动手实践，由每座城市的组织者决定。',
          ]
        : [
            'At Datawhale I wanted learners outside the biggest tech hubs to find people nearby to build with.',
            'Local organizers and I agreed on the theme and timing. Each city chose whom to invite, which questions to explore and what to make together.',
          ];
    }
    if (w.id === 'rumata-workshop') {
      entry.name = zh ? 'Rumata 产品共创工作坊' : 'Rumata product workshop';
      entry.intro = zh
        ? '两位以色列创业者想知道，中国开发者会怎样使用他们的产品。我邀请他们来到南京，和约 50 位开发者及潜在用户一起试用 Rumata。'
        : 'Two Israeli founders wanted to understand how developers in China would use their product. I invited them to Nanjing to try Rumata with around 50 developers and prospective users.';
      entry.text = [
        entry.intro,
        zh
          ? '筹备时，我和创始人先确认了这次试用最想了解的问题，再邀请合适的用户。两位创始人在现场直接听到了第一轮反馈。'
          : 'We agreed on what to learn before inviting participants. The founders got to hear the first reactions in person.',
      ];
      entry.result = zh ? '2026 年 7 月，南京。' : 'Nanjing, July 2026.';
    }
    if (w.id === 'agent-speaking') {
      entry.name = zh ? '31 个 AI Agent 的组织实验' : 'An experiment with 31 AI agents';
      entry.photo = '/blog/ai-employees/agent-town.png';
      entry.role = zh ? '个人实践' : 'Personal experiment';
      entry.text = zh
        ? [
            '最初，31 个 Agent 都直接向我汇报。产品开发完成后，还得由我告诉负责推广的 Agent，可以着手准备发布了。',
            '后来，我让负责开发的 Agent 在完成工作时直接通知下一位。日常决定留给各自的负责人，遇到分歧或难以撤回的决定，再交给我。',
          ]
        : [
            'At first, all 31 agents reported to me. When development finished, I had to tell the marketing agent to prepare the launch.',
            'I later set up direct handoffs. The agents handled routine decisions and brought me the disagreements and decisions that would be hard to reverse.',
          ];
      entry.result = zh
        ? '有一段时间，我开始主动让 Agent 少做一些事。'
        : 'At one point, I deliberately gave the agents less to do.';
    }
    return entry;
  });
  const order = [
    'globaltechevents',
    ...townIds,
    'agent-speaking',
    'rumata-workshop',
    'aix-creation-festival',
    'guanmu',
    'datawhale-aix-events',
    'superai-china',
    'datawhale-city-ecosystem',
  ];
  const rank = (entry: Entry) => {
    const n = order.indexOf(entry.id);
    return n === -1 ? order.length : n;
  };
  return [...personal, ...cases].sort((a, b) => rank(a) - rank(b));
}
