import records from './published.json';

export const origin = 'https://www.rvlfunding.com';
export type Locale = 'en' | 'zh';
type Block = {kind:'p'|'q'|'h'|'small'|'cta'; body:string} | {kind:'table'; body:string[][]};
type Copy = {
  title:string; seoTitle?:string; summary:string; description?:string; keywords?:string[];
  sections?: {heading:string; text:string}[];
  blocks?: Block[];
};
export type Story = {
  slug:string; topic:string; published:string; status:'published';
  en:Copy; zh:Copy; sources:{title:string; zh?:string; url:string}[];
};
export const sections = [
  {id:'life',en:'Life insurance',zh:'美国家庭寿险',guides:['life-insurance']},
  {id:'business',en:'Business protection',zh:'企业保障',guides:['key-person','business-insurance']},
  {id:'legacy',en:'Legacy & succession',zh:'财富传承与股权交接',guides:['buy-sell','legacy']},
  {id:'retirement',en:'Retirement planning',zh:'企业退休计划',guides:['retirement']},
  {id:'tax',en:'Tax & operations',zh:'税务与企业经营',guides:['tax-coordination','business-setup','payroll']},
  {id:'immigration',en:'Executive transfers',zh:'跨国高管调派',guides:['transfers']}
];
export const titles:Record<string,Record<Locale,string>>={
  'life-insurance':{en:'How much life insurance does a business owner need?',zh:'企业主需要多少美国人寿保险？'},
  'key-person':{en:'How would the company cover payroll without its founder?',zh:'如果创始人离世，公司如何支付下一笔工资？'},
  'business-insurance':{en:'What does an importer need for a certificate of insurance?',zh:'进口商如何准备产品责任险证明？'},
  'buy-sell':{en:'Who pays for the shares when a business partner dies?',zh:'股东离世后，谁出钱买下股份？'},
  legacy:{en:'What should an overseas life insurance beneficiary prepare?',zh:'美国寿险受益人在海外，如何提前准备？'},
  retirement:{en:'How do 401(k) and cash balance plans compare?',zh:'企业主如何比较 401(k) 和现金余额计划？'},
  'tax-coordination':{en:'What should U.S. and overseas affiliates reconcile at year-end?',zh:'中美关联公司年末对账要准备哪些资料？'},
  'business-setup':{en:'What comes after U.S. company registration?',zh:'美国公司注册后，开户与首次发薪怎么安排？'},
  payroll:{en:'What goes into a first U.S. payroll?',zh:'美国公司第一次发工资需要准备什么？'},
  transfers:{en:'What should a business bring to an L-1A or EB-1C consultation?',zh:'L-1A 和 EB-1C 律师初谈前，企业要准备什么？'}
};
// Only the public fields of explicitly reviewed articles belong in this repository.
export const articles = (records as Story[]).map(a=>{
  if(a.status!=='published'||!sections.some(s=>s.id===a.topic)||!(/^[a-z0-9]+(-[a-z0-9]+)*$/).test(a.slug)
    ||!/^\d{4}-\d{2}-\d{2}$/.test(a.published)||!a.sources.length
    ||a.sources.some(s=>!s.title||new URL(s.url).protocol!=='https:')
    ||[a.en,a.zh].some(c=>!c.title||!c.summary||(!c.sections?.length&&!c.blocks?.length)
      ||c.sections?.some(p=>!p.heading||!p.text)
      ||c.blocks?.some(b=>b.kind==='table'
        ? b.body.length<2 || b.body.some(row=>row.length!==b.body[0].length||!row.length||row.some(v=>!v))
        : !b.body || !['p','q','h','small','cta'].includes(b.kind))))
    throw Error('Invalid published article');
  return a;
}).sort((a,b)=>b.published.localeCompare(a.published));
if(new Set(articles.map(a=>a.slug)).size!==articles.length) throw Error('Duplicate article URL');
export function link(lang:Locale,slug=''){
  return (lang==='zh'?'/zh':'')+'/insights'+(slug?'/'+slug:'');
}
