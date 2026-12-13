import Link from 'next/link';
import { getZhArticles, zhDate } from '@/lib/zh-articles';
import { PageHero } from '../_components/Article';
import { JsonLd } from '../_components/JsonLd';
import { CtaBand } from '../_components/Sections';
import { R, SITE_URL } from '../content';
import { breadcrumb, buildMetadata, graph, organization, webPage } from '../seo';

const TITLE = '专业文章：签证移民、公司税务与美国落地最新动态';
const DESC = '面向华人企业主与家庭的中文专业文章：美国签证与移民政策、公司税务与合规、跨境经营的最新变化，每篇第一段给出结论并附官方出处。';

export const metadata = buildMetadata({
  path: R.articles,
  title: TITLE,
  description: DESC,
  keywords: ['美国移民最新消息', '美国公司税务新闻', '签证排期解读', '华人企业主美国', '跨境经营合规'],
});

export default function ArticlesHub() {
  const articles = getZhArticles();
  const crumbs = [
    { name: '首页', path: R.home },
    { name: '专业文章', path: R.articles },
  ];
  const list = {
    '@type': 'ItemList',
    itemListElement: articles.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${R.articles}/${a.slug}`, name: a.title })),
  };
  return (
    <>
      <JsonLd data={graph(organization(), webPage(R.articles, TITLE, DESC), breadcrumb(crumbs), list)} />
      <main id="top">
        <PageHero crumbs={crumbs} eyebrow="Articles" h1="专业文章" lead={DESC} />
        <div className="wrap faq-hub">
          {articles.length ? (
            <ul className="q-list">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`${R.articles}/${a.slug}`}>
                    <span>{a.title}</span>
                    <small>
                      {a.category} · 更新于 <time dateTime={a.updated}>{zhDate(a.updated)}</time>
                    </small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              文章即将上线。现在可以先看 <Link href={R.faq}>常见问题解答</Link>。
            </p>
          )}
        </div>
        <CtaBand />
      </main>
    </>
  );
}
