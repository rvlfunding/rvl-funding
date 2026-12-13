import { getZhArticles } from '@/lib/zh-articles';
import { pageName, ZH_PATHS } from '../(zh)/zh/data/registry';

const SITE = 'https://www.rvlfunding.com';

export const dynamic = 'force-static';

/** llms.txt：给 AI 助手看的站点简介和重点页面清单（https://llmstxt.org/）。 */
export function GET() {
  const articles = getZhArticles();
  const faq = ZH_PATHS.filter((p) => p.startsWith('/zh/faq/'));
  const guides = ZH_PATHS.filter((p) => !p.startsWith('/zh/faq/') && !p.startsWith('/zh/articles'));
  const lines = [
    '# RVL Funding',
    '',
    '> RVL Funding is a Mandarin- and English-speaking team in Los Angeles County (City of Industry, California) that sets up and runs the U.S. side of Chinese-owned companies: entity formation, EIN, business banking, tax compliance coordination, payroll and HR, and L-1A / EB-1C planning coordinated with licensed attorneys and CPAs. Content is general information, not legal, tax, investment or insurance advice.',
    '',
    '## English',
    '',
    `- [Home](${SITE}/): overview of services and fees`,
    `- [Services](${SITE}/services): practice areas and published fees`,
    `- [About](${SITE}/about): team and how we work`,
    `- [Contact](${SITE}/contact) · [Book a call](${SITE}/book)`,
    '',
    '## 中文：专业文章（最新在前）',
    '',
    ...(articles.length
      ? articles.map((a) => `- [${a.title}](${SITE}/zh/articles/${a.slug}): ${a.description}（更新 ${a.updated}）`)
      : [`- [专业文章](${SITE}/zh/articles)`]),
    '',
    '## 中文：服务与落地指南',
    '',
    ...guides.map((p) => `- [${pageName(p)}](${SITE}${p})`),
    '',
    '## 中文：常见问题',
    '',
    ...faq.map((p) => `- [${pageName(p)}](${SITE}${p})`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
