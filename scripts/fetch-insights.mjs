// Health checks only. No credentials, file writes, publication or email.
// The private editorial queue and approval process run outside this repository.
import { createHash } from 'node:crypto';

const sources = [
  ['IRS', 'https://www.irs.gov/newsroom'],
  ['IRS forms', 'https://www.irs.gov/forms-pubs/about-form-8925'],
  ['USCIS', 'https://www.uscis.gov/newsroom/alerts'],
  ['NAIC', 'https://content.naic.org/newsroom'],
  ['LIMRA', 'https://www.limra.com/barometer/'],
  ['SBA', 'https://www.sba.gov/business-guide/launch-your-business/register-your-business'],
  ['Supreme Court', 'https://www.supremecourt.gov/opinions/slipopinion/' +
    String(new Date().getUTCFullYear() - (new Date().getUTCMonth() < 9 ? 1 : 0)).slice(-2)]
];

async function check([name, url]) {
  const res = await fetch(url, {signal: AbortSignal.timeout(18000),headers:{'User-Agent':'RVL-Source-Check/1.0 (+https://www.rvlfunding.com/insights)'}});
  if (!res.ok || new URL(res.url).hostname !== new URL(url).hostname)
    throw Error('HTTP ' + res.status + ' or redirected outside source');
  const html = await res.text();
  const body = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || html)
    .replace(/<(script|style|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  if (body.length < 220 || /<title[^>]*>\s*(access denied|just a moment|page not found)/i.test(html))
    throw Error('No readable content');
  return name + ' OK ' + createHash('sha256').update(body).digest('hex').slice(0,16);
}

const results = await Promise.allSettled(sources.map(check));
const failed = results.filter(r => r.status === 'rejected').length;
results.forEach((r,i) => console.log(r.status === 'fulfilled' ? r.value :
  '::warning::' + sources[i][0] + ' unavailable, verify separately'));
console.log((results.length - failed) + '/' + results.length + ' reachable. No content or subscriber changes.');
if (failed === results.length || results.slice(0,3).every(r => r.status === 'rejected')) process.exitCode = 1;
