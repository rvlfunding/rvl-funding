import { articles } from '@/insights/catalog';
import type { MetadataRoute } from 'next';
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
const PAIRS: Record<string, string> = {
  "/": "/zh",
  "/insights": "/zh/insights",
  ...Object.fromEntries(articles.map(a => ["/insights/"+a.slug, "/zh/insights/"+a.slug])),
  "/funding-gap-calculator": "/zh/funding-gap-calculator",
  "/life-insurance": "/zh/life-insurance",
  "/key-person": "/zh/key-person",
  "/start": "/zh/start",
  "/retirement": "/zh/retirement",
  "/legacy": "/zh/legacy",
  "/about": "/zh/about",
  "/transfers": "/zh/transfers",
  "/guides": "/zh/guides",
  "/book": "/zh/book",
  "/tax-coordination": "/zh/tax-coordination",
  "/business-insurance": "/zh/business-insurance",
  "/website-privacy": "/zh/website-privacy",
  "/business-setup": "/zh/business-setup",
  "/buy-sell": "/zh/buy-sell",
  "/payroll": "/zh/payroll",
  "/connect": "/zh/connect",
  "/services": "/zh/services"
};
const counterpart: Record<string,string> = Object.fromEntries(Object.entries(PAIRS).map(([en, zh]) => [zh, en]));

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = new Set([...EN_PATHS, ...ZH_PATHS, ...Object.keys(PAIRS), ...Object.values(PAIRS)]);
  return Array.from(paths, (p) => {
    const en = counterpart[p] || p;
    const zh = PAIRS[en];
    return {
      url: SITE + p,
      ...(zh ? { alternates: { languages: { 'en-US': SITE + en, 'zh-Hans': SITE + zh, 'x-default': SITE + en } } } : {}),
    };
  });
}
