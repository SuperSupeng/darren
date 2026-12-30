import Image from 'next/image';
import { talkRecords } from '@/lib/talk-records';
import { Link } from '@/i18n/navigation';
import { getPortfolio, getWorkById } from '@/lib/portfolio';
import { getExperienceArchive } from '@/lib/experience-archive';
import ContactActions from '@/components/ContactActions';
import {
  pricingLine,
  serviceIds,
  serviceOffers,
  talkList,
  visitArchiveLinks,
  visitCaseIds,
} from '@/lib/services-copy';
import '@/components/spatial/interiors.css';
import '@/components/spatial/collaboration-reading.css';

export default function ServicesClient({ locale }: { locale: string }) {
  const language = locale === 'zh' ? 'zh' : 'en';
  const { collaborations } = getPortfolio(locale);
  const zh = language === 'zh';
  const talks = talkList[language].filter((title) => !title.includes('QCon'));
  const visit = getWorkById(locale, 'superai-china');
  const archiveTitles = new Map(
    getExperienceArchive(locale).flatMap((section) => section.entries.map((entry) => [entry.id, entry.title])),
  );
  const visitLinks = [
    ...visitCaseIds.map((id) => {
      const work = getWorkById(locale, id);
      if (!work) throw new Error(`Missing visit case: ${id}`);
      return { href: `/work/${work.id}`, title: work.title };
    }),
    ...visitArchiveLinks.map((item) => ({
      href: item.href,
      title: archiveTitles.get(item.id) ?? item.id,
    })),
  ];
  const copy =
    language === 'zh'
      ? {
          title: '讲座与交流',
          directions: '合作方式',
          otherDirections: '其他合作方式',
          cta: '想邀请一场分享，或安排一次交流？',
          ctaBody: '来信告诉我活动面向谁，预计什么时候举办。具体形式可以一起商量。',
        }
      : {
          title: 'Talks & exchanges',
          directions: 'Ways to collaborate',
          otherDirections: 'Other ways to collaborate',
          cta: 'Planning a talk, workshop, or visit?',
          ctaBody:
            'Tell me who will be there and when you plan to meet. We can work out the format together.',
        };

  return (
    <main id="main-content" tabIndex={-1} className="interior-page interior-services collaboration-reading">
      <div className="collaboration-reading-wrap">
        <header className="collaboration-reading-intro">
          <div className="stage-billing">
          <span className="stage-label" lang="en">Darren Su &nbsp; / &nbsp; On stage</span>
          <h1>{copy.title}</h1>
          <p>
            {language === 'zh'
              ? '把工作交给 AI 之后，为什么负责人反而更忙了？这是我管理 31 个 Agent 时遇到的问题，也是我在企业和开发者社区分享的一个主题。'
              : 'I help visiting teams meet the people building AI products and open-source communities in China. I also run workshops on how to share work with AI, drawing on what went wrong when I managed 31 agents.'}
          </p>
          {zh && <p>如果你想了解中国的 AI 创业和开源社区，我也会陪同团队走访企业、高校和社区。</p>}
          <Link className="collaboration-reading-link" href="#invitation">
            {zh ? '邀请我分享或安排走访 ↓' : 'Plan a talk or visit ↓'}
          </Link>
          </div>
          <figure className="talk-print">
            <Image
              src="/images/work/08.jpg"
              width={780}
              height={520}
              sizes="(max-width:760px) 100vw, 65vw"
              alt={
                zh ? '苏鹏与三位嘉宾在台上讨论 AI 创业' : 'Darren Su in conversation with three other panelists'
              }
              preload
            />
            <figcaption>{zh ? '圆桌对谈 · AI 创业的新路径' : 'Panel · New paths for AI founders'}</figcaption>
          </figure>
        </header>
        <nav id="collaboration-options" className="collaboration-reading-index" aria-label={copy.directions}>
          {collaborations.map((path) => (
            <Link href={`#${path.id}`} key={path.id}>
              {path.title}
              <span aria-hidden="true">↓</span>
            </Link>
          ))}
        </nav>
        <div className="collaboration-reading-directions">
          {collaborations.map((path) => {
            const offer =
              path.id === serviceIds.talks ? serviceOffers.talks[language] : serviceOffers.visits[language];
            return (
              <article
                id={path.id}
                key={path.id}
                tabIndex={-1}
                aria-labelledby={`${path.id}-title`}
                className={`collaboration-reading-direction collaboration-reading-${path.id}`}
              >
                <header className="collaboration-reading-heading">
                  <h2 id={`${path.id}-title`}>{offer.title}</h2>
                  {path.id === serviceIds.talks && (
                    <Link className="talk-stage" href="/projects#ai-creators-day">
                      <Image
                        src="/images/work/10.jpg"
                        alt={zh ? 'AI Creators Day 舞台现场' : 'On stage at AI Creators Day'}
                        width={600}
                        height={400}
                        sizes="(max-width:760px) 80vw, 330px"
                      />
                      AI Creators Day ↗
                    </Link>
                  )}
                </header>
                <div className="collaboration-reading-detail">
                  <section className="collaboration-reading-help" aria-labelledby={`${path.id}-title`}>
                    {offer.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                    {path.id === serviceIds.talks ? (
                      <>
                        <Link href="/blog/managing-31-ai-employees" className="talk-example">
                          {zh
                            ? '读相关长文《管了 31 个 AI 员工之后，我重新理解了管理学》'
                            : 'Read the essay behind my talks on managing 31 agents'}{' '}
                          →
                        </Link>
                        <div className="talk-recent">
                          <h3>{zh ? '近期分享与主持' : 'Recent talks and panels'}</h3>
                          <ul>
                            {talks.slice(0, 3).map((talk) => (
                              <li key={talk}>{talk}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="talk-programme">
                          <h3>{zh ? '活动记录与报道' : 'Programmes and reports'}</h3>
                          {talkRecords.map((record) => {
                            const [venue, role, description] = record[language];
                            return (
                              <div className="talk-record" key={record.sources[0].href}>
                                <div>
                                  <time dateTime={record.date}>{record.date.replace('-', '.')}</time> · {role}
                                </div>
                                <h4>{venue}</h4>
                                <p>{description}</p>
                                {record.sources.map((source) => (
                                  <a
                                    key={source.href}
                                    href={source.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    {source[language]} <span aria-hidden="true">↗</span>
                                  </a>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                        <details className="talk-archive">
                          <summary>{zh ? '更多分享与主持' : 'More talks and panels'}</summary>
                          <ul>
                            {talks.slice(3).map((talk) => (
                              <li key={talk}>{talk}</li>
                            ))}
                          </ul>
                        </details>
                      </>
                    ) : (
                      <>
                        {visit?.image && (
                          <Link className="visit-album" href="/work/superai-china">
                            <Image
                              src={visit.image}
                              alt={visit.imageAlt || ''}
                              width={680}
                              height={400}
                              sizes="(max-width: 760px) 90vw, 540px"
                            />
                            <span>
                              {zh ? '陪 SuperAI 在杭州、上海走访的几天' : 'With SuperAI in Hangzhou and Shanghai'}{' '}
                              →
                            </span>
                          </Link>
                        )}
                        <ul>
                          {visitLinks
                            .filter((item) => !visit?.image || item.href !== '/work/superai-china')
                            .map((item) => (
                              <li key={item.href}>
                                <Link href={item.href}>{item.title}</Link>
                              </li>
                            ))}
                        </ul>
                      </>
                    )}
                  </section>
                  <Link className="collaboration-reading-back" href="#collaboration-options">
                    {copy.otherDirections}
                    <span aria-hidden="true">↑</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <section
          id="invitation"
          className="collaboration-reading-inquiry"
          aria-labelledby="collaboration-inquiry-title"
        >
          <header>
            <h2 id="collaboration-inquiry-title">{copy.cta}</h2>
          </header>
          <div className="collaboration-reading-inquiry-body">
            <p>{copy.ctaBody}</p>
            <p>
              {pricingLine[language]}
              {zh ? '。' : ''}
            </p>
            <Link className="collaboration-reading-link" href="/consulting">
              {zh
                ? '有具体的业务问题想单独讨论？了解咨询服务 →'
                : 'For a private discussion about your business, explore consulting →'}
            </Link>
            <ContactActions locale={locale} context="services-cta" className="collaboration-reading-contact" />
          </div>
        </section>
      </div>
    </main>
  );
}
