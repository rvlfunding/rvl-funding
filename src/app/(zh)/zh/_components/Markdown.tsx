import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * 文章正文用的极简 Markdown：## / ### 标题、段落、- 或 1. 列表、**加粗**、[链接](网址)。
 * 只支持这些写法，足够写专业文章，也不引入额外依赖。
 */
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1]) out.push(<strong key={k}>{m[1]}</strong>);
    else {
      const href = m[3];
      out.push(
        href.startsWith('/') ? (
          <Link key={k} href={href}>
            {m[2]}
          </Link>
        ) : (
          <a key={k} href={href} target="_blank" rel="noopener noreferrer">
            {m[2]}
          </a>
        ),
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const blocks = source
    .replace(/^(#{2,3}\s.*)$/gm, '\n$1\n')
    .split(/\r?\n\s*\r?\n/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, bi) => {
        const key = `b${bi}`;
        const lines = b.split(/\r?\n/);
        if (/^###\s/.test(b)) return <h3 key={key}>{inline(b.replace(/^###\s+/, ''), key)}</h3>;
        if (/^##\s/.test(b)) return <h2 key={key}>{inline(b.replace(/^##\s+/, ''), key)}</h2>;
        if (lines.every((l) => /^[-*]\s/.test(l)))
          return (
            <ul key={key}>
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^[-*]\s+/, ''), `${key}-${li}`)}</li>
              ))}
            </ul>
          );
        if (lines.every((l) => /^\d+\.\s/.test(l)))
          return (
            <ol key={key}>
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\d+\.\s+/, ''), `${key}-${li}`)}</li>
              ))}
            </ol>
          );
        return <p key={key}>{inline(lines.join(''), key)}</p>;
      })}
    </>
  );
}
