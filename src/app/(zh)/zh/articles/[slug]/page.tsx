import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getZhArticle, getZhArticles, zhDate } from '@/lib/zh-articles';
import { Disclaimer, PageHero } from '../../_components/Article';
import { JsonLd } from '../../_components/JsonLd';
import { Markdown } from '../../_components/Markdown';
import { CtaBand } from '../../_components/Sections';
import { R, SITE_URL } from '../../content';
import { breadcrumb, buildMetadata, graph, ORG_ID, organization } from '../../seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getZhArticles().map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const a = getZhArticle(slug);
  if (!a) return {};
  return buildMetadata({ path: `${R.articles}/${a.slug}`, title: a.seoTitle, description: a.description, keywords: a.keywords });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = getZhArticle(slug);
  if (!a) notFound();
  const path = `${R.articles}/${a.slug}`;
  const crumbs = [
    { name: '首页', path: R.home },
    { name: '专业文章', path: R.articles },
    { name: a.title, path },
  ];
  const ld = graph(
    organization(),
    {
      '@type': 'Article',
      '@id': `${SITE_URL}${path}#article`,
      headline: a.title,
      description: a.description,
      inLanguage: 'zh-Hans',
      datePublished: a.date,
      dateModified: a.updated,
      author: { '@type': 'Organization', name: a.author, url: SITE_URL },
      publisher: { '@id': ORG_ID },
      mainEntityOfPage: `${SITE_URL}${path}`,
      ...(a.keywords.length ? { keywords: a.keywords.join(', ') } : {}),
    },
    breadcrumb(crumbs),
  );

  return (
    <>
      <JsonLd data={ld} />
      <main id="top">
        <PageHero crumbs={crumbs} eyebrow={a.category} h1={a.title} lead={a.description} />
        <div className="wrap article">
          <article className="article-body">
            <p className="reviewed">
              {a.author} · 发布 <time dateTime={a.date}>{zhDate(a.date)}</time>
              {a.updated !== a.date ? (
                <>
                  {' '}
                  · 更新 <time dateTime={a.updated}>{zhDate(a.updated)}</time>
                </>
              ) : null}
            </p>
            <Markdown source={a.body} />
            <p className="reviewed">
              <Link href={R.articles}>返回全部文章</Link>
            </p>
            <Disclaimer />
          </article>
        </div>
        <CtaBand />
      </main>
    </>
  );
}
