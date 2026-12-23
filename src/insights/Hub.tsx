import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { articles, link, origin, sections, titles, type Locale } from './catalog';
import SubscribeForm from '../app/(site)/insights/SubscribeForm';
import css from './hub.module.css';

export function metadata(lang:Locale, slug=''):Metadata {
  const zh=lang==='zh';
  const a=articles.find(x=>x.slug===slug);
  if(slug&&!a) notFound();
  const title=a?.[lang].title||(zh?'企业主寿险、股权交接与美国经营资讯':'Life Insurance & Business Insights for Owners');
  const description=a?.[lang].summary||(zh?'从家庭生活费、企业发薪和股权收购三个问题出发，查阅中英文寿险、退休计划、企业税务及高管调派指南。':'Explore bilingual guides to family life insurance, key person protection, buy-sell agreements, retirement plans and U.S. operations.');
  const url=origin+link(lang,slug);
  return {title,description,alternates:{canonical:url,languages:{'en-US':origin+link('en',slug),'zh-Hans':origin+link('zh',slug),'x-default':origin+link('en',slug)}},
    openGraph:{title,description,url,type:a?'article':'website',images:[origin+'/rvl-2027/assets/1-1920.webp']}};
}
export function Hub({lang,slug=''}:{lang:Locale;slug?:string}){
  const zh=lang==='zh',t=(cn:string,en:string)=>zh?cn:en;
  const prefix=zh?'/zh':'', home=prefix||'/';
  const article=articles.find(a=>a.slug===slug);
  if(slug&&!article) notFound();
  const topic=sections.find(x=>x.id===article?.topic);
  const url=origin+link(lang,slug);
  const name=t('企业主资讯中心','Owner insights');
  const alternate=<a href={link(zh?'en':'zh',slug)} hrefLang={zh?'en-US':'zh-Hans'}>{t('English','中文')} ↗</a>;
  const data=article?{'@type':'Article',headline:article[lang].title,datePublished:article.published,
    author:{'@type':'Organization',name:'RVL Funding Inc.'},description:article[lang].summary,citation:article.sources.map(s=>s.url)}
    :{'@type':'CollectionPage',name,mainEntity:{'@type':'ItemList',itemListElement:[...articles.map(a=>({name:a[lang].title,url:origin+link(lang,a.slug)})),...sections.flatMap(s=>s.guides.map(k=>({name:titles[k][lang],url:origin+prefix+'/'+k})))].map((r,i)=>({'@type':'ListItem',position:i+1,...r}))}};
  const structured={'@context':'https://schema.org','@graph':[{...data,url,inLanguage:zh?'zh-Hans':'en-US'},
   {'@type':'BreadcrumbList',itemListElement:[[home,t('首页','Home')],[link(lang),name],...(article?[[link(lang,slug),article[lang].title]]:[])].map(([p,n],i)=>({'@type':'ListItem',name:n,item:origin+p,position:i+1}))}]};
  return <main lang={lang} className={css.hub}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
    <div className={css.cover}>
      <div className={css.inner}>
        <div className={css.row}><a href={article?link(lang):home}>← {article?name:t('首页','Home')}</a>{alternate}</div>
        <div className={css.lead}>
          <div className={css.tag}>{topic?.[lang]||'RVL FUNDING INC.'}</div>
          <h1>{article?.[lang].title||name}</h1>
          <p>{article?.[lang].summary||t('家人的生活费、公司的工资、合伙人的股权，哪一笔钱最先需要到账？','Family bills, payroll or a partner buyout. Which payment comes due first?')}</p>
          {article?<time dateTime={article.published}>{article.published}</time>:<a className={css.action} href={prefix+'/funding-gap-calculator'}>{t('估算资金缺口','Estimate a funding gap')} →</a>}
        </div>
      </div>
    </div>
    {article?<article className={css.read}>
      {article[lang].sections.map((s,i)=><div key={i}><h2>{s.heading}</h2><p>{s.text}</p></div>)}
      <h2>{t('查阅原文','Sources')}</h2>
      {article.sources.map(s=><p key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.title} ↗</a></p>)}
      <p>{t('仅供一般信息参考。具体保险、法律或税务问题请向相应持牌专业人士确认。','For general information. Discuss your own situation with an appropriately licensed professional.')}</p>
      <div className={css.row}><a href={link(lang)+'#'+topic?.id}>{t('相关指南','Related guides')} →</a><a href={prefix+'/book'}>{t('预约初谈','Book a call')} →</a></div>
    </article>:<>
      <div className={css.inner}>
        <nav className={css.menu} aria-label={t('按主题查找','Browse by topic')}>{sections.map(s=><a key={s.id} href={'#'+s.id}>{s[lang]}</a>)}</nav>
        {articles.length>0&&<div className={css.latest}><h2>{t('最新文章','Recent articles')}</h2>
        {articles.slice(0,3).map(a=><a className={css.item} key={a.slug} href={link(lang,a.slug)}><span>{a[lang].title}</span><time>{a.published}</time></a>)}</div>}
        <div className={css.grid}>{sections.map((s,i)=><section className={css.topic} id={s.id} key={s.id}>
           <div className={css.number}>0{i+1}</div><h2>{s[lang]}</h2>
           {articles.filter(a=>a.topic===s.id).map(a=><a className={css.item} key={a.slug} href={link(lang,a.slug)}><span>{a[lang].title}</span><time>{a.published}</time></a>)}
           {s.guides.map(k=><a className={css.item} key={k} href={prefix+'/'+k}><span>{titles[k][lang]}</span><span aria-hidden="true">↗</span></a>)}
        </section>)}</div>
        <div className={css.row}><a href={prefix+'/guides'}>{t('全部准备清单','All checklists')} →</a><a href={prefix+'/book'}>{t('预约 15 分钟初谈','Book a 15-minute call')} →</a></div>
      </div>
      <section className={css.subscribe}><h2>{t('订阅企业主简报','Get the owner briefing')}</h2>
        <p>{t('接收精选文章，可随时退订。','Selected insights by email. Unsubscribe at any time.')}</p><SubscribeForm zh={zh}/>
        <a href={prefix+'/privacy'}>{t('隐私政策','Privacy policy')}</a>
      </section>
    </>}
  </main>
}
