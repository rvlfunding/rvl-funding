import type { MetadataRoute } from 'next';
import { getZhArticles } from '@/lib/zh-articles';
import { ZH_PATHS } from './(zh)/zh/data/registry';

const SITE = 'https://www.rvlfunding.com';

/** 英文公开页面。不含会员、内部参考与误建的路径。 */
const EN_PATHS = [
  '/',
  '/about',
  '/services',
  '/contact',
  '/insights',
  '/book',
  '/resources',
  '/resources/ca-formation',
  '/l1a-checklist',
  '/tax-summary',
  '/ref',
];

/** 中英文互为对应的页面。 */
const PAIRS: Record<string, string> = { '/': '/zh', '/about': '/zh/about' };
const ZH_TO_EN = Object.fromEntries(Object.entries(PAIRS).map(([en, zh]) => [zh, en]));

/**
 * lastModified 只写真实的修改日期（目前是中文文章的 updated）。
 * 以前每页都写部署时间，搜索引擎会认为这个日期不可信而忽略整份站点地图的日期。
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getZhArticles();
  const updated: Record<string, string> = Object.fromEntries(articles.map((a) => [`/zh/articles/${a.slug}`, a.updated]));
  if (articles[0]) updated['/zh/articles'] = articles[0].updated;

  const en = EN_PATHS.map((p) => ({
    url: `${SITE}${p}`,
    ...(PAIRS[p] ? { alternates: { languages: { en: `${SITE}${p}`, 'zh-Hans': `${SITE}${PAIRS[p]}` } } } : {}),
  }));
  const zh = ZH_PATHS.map((p) => ({
    url: `${SITE}${p}`,
    ...(updated[p] ? { lastModified: updated[p] } : {}),
    ...(ZH_TO_EN[p] ? { alternates: { languages: { 'zh-Hans': `${SITE}${p}`, en: `${SITE}${ZH_TO_EN[p]}` } } } : {}),
  }));
  return [...en, ...zh];
}
