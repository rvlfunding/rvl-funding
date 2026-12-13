import fs from 'fs';
import path from 'path';

/** 中文专业文章：内容放在 content/zh-articles/<slug>.md，格式见该文件夹的 README.md。 */
export type ZhArticle = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  keywords: string[];
  category: string;
  date: string;
  updated: string;
  author: string;
  body: string;
};

const DIR = path.join(process.cwd(), 'content', 'zh-articles');
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parse(slug: string, raw: string): ZhArticle {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`文章缺少开头的 --- 信息块：${slug}.md`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ['title', 'description', 'date']) {
    if (!meta[key]) throw new Error(`文章 ${slug}.md 缺少 ${key}`);
  }
  const updated = meta.updated || meta.date;
  if (!DATE_RE.test(meta.date) || !DATE_RE.test(updated)) throw new Error(`文章 ${slug}.md 的日期格式应为 YYYY-MM-DD`);
  return {
    slug,
    title: meta.title,
    seoTitle: meta.seoTitle || meta.title,
    description: meta.description,
    keywords: (meta.keywords || '').split(/[,，]/).map((k) => k.trim()).filter(Boolean),
    category: meta.category || '专业文章',
    date: meta.date,
    updated,
    author: meta.author || 'RVL Funding 团队',
    body: m[2].trim(),
  };
}

/** 全部文章，最近更新的在前。 */
export function getZhArticles(): ZhArticle[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      if (!SLUG_RE.test(slug)) throw new Error(`文章文件名只能用小写字母、数字和短横线：${f}`);
      return parse(slug, fs.readFileSync(path.join(DIR, f), 'utf-8'));
    })
    .sort((a, b) => (a.updated < b.updated ? 1 : a.updated > b.updated ? -1 : a.slug.localeCompare(b.slug)));
}

export function getZhArticle(slug: string): ZhArticle | undefined {
  return getZhArticles().find((a) => a.slug === slug);
}

/** 2026-12-14 → 2026 年 12 月 14 日 */
export function zhDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y} 年 ${m} 月 ${d} 日`;
}
