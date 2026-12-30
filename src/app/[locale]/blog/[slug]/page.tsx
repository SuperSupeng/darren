import { getSeriesCopy } from '@/lib/series';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getAllPosts, getPostBySlug } from '@/lib/blog';
import { locales } from '@/i18n/config';
import JsonLd from '@/components/JsonLd';
import DetailTitle from '@/components/DetailTitle';
import { articleBody, articleDestination, type ReadingSection } from '@/lib/article-reading';
import { journalEntries } from '@/lib/journal';
import ReadingTools, { CopyArticle } from '@/components/blog/ReadingTools';
import ArticleDate from '@/components/blog/ArticleDate';
import '@/components/spatial/interiors.css';
import '@/components/blog/reader.css';
import { absoluteLocalizedUrl, articleStructuredData, createPageMetadata, getBlogPageMetadata } from '@/lib/seo';
import { renderMarkdown } from '@/lib/render-markdown';
import { optimizeArticleImage } from '@/lib/optimize-article-image';

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return getAllPosts(params.locale).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const post = getPostBySlug(slug, locale);

  if (!post) {
    return {
      title: locale === 'zh' ? '页面未找到' : 'Page not found',
      description: locale === 'zh' ? '这个页面不存在，或者暂时没有对应语言的版本。' : 'This page does not exist, or is not yet available in this language.',
      alternates: { canonical: `/${locale}/blog/${slug}` },
      robots: { index: false, follow: false },
    };
  }

  const availableLocales = locales.filter((item) => getPostBySlug(slug, item));
  const document = getBlogPageMetadata(post);
  return createPageMetadata({
    locale,
    path: `/blog/${slug}`,
    title: document.title,
    description: document.description,
    keywords: document.keywords,
    image: post.image.url,
    imageWidth: post.image.width,
    imageHeight: post.image.height,
    imageAlt: post.title,
    availableLocales,
    openGraphType: 'article',
    publishedTime: post.date,
    modifiedTime: post.dateModified,
    authors: post.authors,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const post = getPostBySlug(slug, locale);
  const t = await getTranslations({ locale, namespace: 'blog' });

  if (!post) {
    notFound();
  }

  const zh = locale === 'zh';
  const sections: ReadingSection[] = [];
  const related = journalEntries(getAllPosts(locale), zh ? 'zh' : 'en').find(entry => entry.slug === post.slug)?.related;
  const destination = articleDestination(post.slug, zh);
  const renderedContent = renderMarkdown(articleBody(post.content), post.title, locale, {
    onSection: section => sections.push(section),
    responsiveImages: true,
    optimizeImage: optimizeArticleImage,
  });
  const shareUrl = absoluteLocalizedUrl(locale, `/blog/${post.slug}`);
  const listHref = '/blog';
  const backLabel = t('backToList');

  return (
    <>
      <JsonLd data={articleStructuredData(post, locale)} />
      <main id="main-content" tabIndex={-1} className="interior-page reading-page">
        <div className="interior-wrap">
          <nav className="interior-back-link" aria-label={locale === 'zh' ? '文章导航' : 'Article navigation'}>
            <Link href={listHref} className="interior-text-link">← {backLabel}</Link>
            {post.series && <Link className="interior-text-link" href={`/blog/topic/${post.series}`}>{getSeriesCopy(post.series, locale).name}</Link>}
          </nav>
          <div className="reading-layout">
            <article className="reading-sheet" id="article-top">
              <header className="reading-header">
                {post.tags.length > 0 && <div className="interior-tags">{post.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
                <DetailTitle title={post.title} locale={locale} />
                {post.slug === 'changzhi-small-city-ai' || post.slug === 'jindongnan-travel-notes' ? null : <p className="reading-deck">{post.description}</p>}
                <div className="reading-byline">
                  <ArticleDate post={post} locale={locale} />
                  <span aria-hidden="true">·</span>
                  <span>{post.readingTime} {t('minRead')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.authors.map((author, index) => (
                    <Fragment key={author}>
                      {index > 0 ? locale === 'zh' ? '、' : ', ' : null}
                      {author === 'Darren Su' || author === '苏鹏' || author === 'Darren Su / 苏鹏'
                        ? <Link href="/about" rel="author">{author}</Link>
                        : author}
                    </Fragment>
                  ))}</span>
                </div>
              </header>
              <div className="reader-body">
                <ReadingTools key={post.slug} zh={zh} sections={sections} />
                <div className="reading-prose" dangerouslySetInnerHTML={{ __html: renderedContent }} />
              </div>
              {(related || destination) && <nav className="reader-next" aria-label={zh ? '延伸阅读' : 'Further reading'}>
                {related && <Link href={'/blog/' + related.slug}>
                  <small>{zh ? '接着读' : 'Read next'}</small><span>{related.title} <b aria-hidden="true">→</b></span>
                </Link>}
                {destination && <Link href={destination.href}>{destination.title} ↗</Link>}
              </nav>}
              <footer className="reading-footer">
                <Link href={listHref} className="interior-text-link">← {backLabel}</Link>
                <div className="reading-share"><CopyArticle key={shareUrl} zh={zh} url={shareUrl}/><a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" aria-label={locale === 'zh' ? '分享到 X' : 'Share on X'}>
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                </a></div>
              </footer>
            </article>
          </div>
        </div>
      </main>
    </>
  );
}
