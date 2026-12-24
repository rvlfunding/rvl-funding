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
  const description=a?.[lang].description||a?.[lang].summary||(zh?'查阅美国公司股东分红与高管奖金、个人现金流、家庭保障、股权交接、退休计划和跨境经营的中英文案例与指南。':'Explore bilingual insights on U.S. C corp dividends, founder compensation, family protection, business succession, retirement and cross-border operations.');
  const url=origin+link(lang,slug);
  const image=origin+'/rvl-2027/assets/1-1920.webp';
  return {title:a?.[lang].seoTitle || title,description,alternates:{canonical:url,languages:{'en-US':origin+link('en',slug),'zh-Hans':origin+link('zh',slug),'x-default':origin+link('en',slug)}},
    twitter:{card:'summary_large_image',title,description,images:[image]},
    openGraph:{title,description,url,siteName:'RVL Funding',locale:zh?'zh_CN':'en_US',images:[image],
      ...(a?{type:'article' as const,publishedTime:a.published,tags:a[lang].keywords}:{type:'website' as const})}};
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
    mainEntityOfPage:url,image:[origin+'/rvl-2027/assets/1-1920.webp'],articleSection:topic?.[lang],keywords:article[lang].keywords,
    author:{'@type':'Organization',name:'RVL Funding Inc.',url:origin+prefix+'/about'},
    publisher:{'@type':'Organization',name:'RVL Funding Inc.',url:origin},
    description:article[lang].description||article[lang].summary,citation:article.sources.map(s=>s.url)}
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
      {article[lang].sections?.map((s,i)=><div key={i}><h2>{s.heading}</h2><p>{s.text}</p></div>)}
      {article[lang].blocks?.map((block,i)=>{
        if(block.kind==='table'){
          const [labels,...rows]=block.body;
          return <div key={i} className={css.comparison}>
            <table aria-label={labels.join(' · ')}>
              <thead><tr>{labels.map((cell,j)=><th key={j} scope="col">{cell}</th>)}</tr></thead>
              <tbody>{rows.map(([label,...values],k)=><tr key={k}>
                <th scope="row">{label}</th>{values.map((v,j)=><td key={j}>{v}</td>)}
              </tr>)}</tbody>
            </table>
          </div>;
        }
        if(block.kind==='h') return <h2 key={i}>{block.body}</h2>;
        if(block.kind==='cta') return <aside className={css.consult} key={i}>
          <p>{block.body}</p><a href={prefix+'/book'}>{t('预约 15 分钟初谈','Book a 15-minute call')} →</a>
        </aside>;
        return <p key={i} className={block.kind==='q'?css.callout:block.kind==='small'?css.note:undefined}>{block.body}</p>;
      })}
      <details className={css.citations}>
        <summary>{t('测算依据与延伸阅读','Sources and further reading')} ({article.sources.length})</summary>
        <ul>{article.sources.map(s=><li key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{zh?s.zh||s.title:s.title} ↗</a></li>)}</ul>
      </details>
      <p>{t('仅供一般信息参考。具体保险、法律或税务问题请向相应持牌专业人士确认。','For general information. Discuss your own situation with an appropriately licensed professional.')}</p>
      {topic && <nav className={css.related} aria-label={t('相关指南','Related guides')}>
        {topic.guides.map(k=><a key={k} href={prefix+'/'+k}>{titles[k][lang]} →</a>)}
      </nav>}
      <div className={css.row}><a href={link(lang)+'#'+topic?.id}>{t('相关指南','Related guides')} →</a><a href={prefix+'/book'}>{t('预约初谈','Book a call')} →</a></div>
    </article>:<>
      <div className={css.inner}>
        <nav className={css.menu} aria-label={t('按主题查找','Browse by topic')}>{sections.map(s=><a key={s.id} href={'#'+s.id}>{s[lang]}</a>)}</nav>
        {articles.length>0&&<div className={css.latest}><h2>{t('最新文章','Recent articles')}</h2>
        {articles.slice(0,3).map(a=><a className={css.item} key={a.slug} href={link(lang,a.slug)}><span><strong>{a[lang].title}</strong><span className={css.abstract}>{a[lang].summary}</span></span><time dateTime={a.published}>{a.published}</time></a>)}</div>}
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
