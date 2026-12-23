const $=id=>document.getElementById(id);
const cn=document.documentElement.lang==='zh-Hans';
const toggle=v=>{$('menu').setAttribute('aria-expanded',String(v));$('links').classList.toggle('open',v)};
$('menu').onclick=()=>toggle(!$('links').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
document.addEventListener('click',e=>{if(!e.target.closest('nav'))toggle(false)});
document.querySelectorAll('[data-print]').forEach(b=>b.onclick=()=>window.print());
if($('top')){
 const hero=$('top'), slides=[...hero.querySelectorAll('.scene')], buttons=[...hero.querySelectorAll('.pager button[data-i]')], motion=matchMedia('(prefers-reduced-motion: reduce)');
 let elapsed=0,last=0,position=0,paused=motion.matches,inView=true,frame=0;
 const duration=11500;
 function run(){
 cancelAnimationFrame(frame);last=0;
 $('pause').setAttribute('aria-label',paused?(cn?'播放背景':'Play background'):(cn?'暂停背景':'Pause background'));
 $('pauseIcon').setAttribute('d',paused?'M4 2L14 8 4 14Z':'M3 2h3v12H3zM10 2h3v12h-3z');
 if(!paused&&!document.hidden&&inView)frame=requestAnimationFrame(tick)
 }
 function draw(){
 const f=elapsed/duration;
 slides[position].firstElementChild.style.transform='scale('+(1+f*.048)+')';
 buttons[position].querySelector('.track span').style.transform='scaleX('+f+')'
 }
 function go(i){
 if(i===position)return;
 position=i;elapsed=0;hero.dataset.scene=i;
 slides.forEach((s,j)=>{s.style.opacity=j===i||j===0?'1':'0';buttons[j].setAttribute('aria-pressed',String(j===i))});
 const copy=$('copy'+i);
 $('heroHeading').replaceChildren(copy.content.cloneNode(true));
 $('intro').textContent=copy.dataset.caption;
 if(!motion.matches)for(const t of [$('heroHeading'),$('intro')])t.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:850,easing:'ease-out'});
 draw()
 }
 function tick(now){if(last)elapsed+=Math.min(now-last,100);last=now;if(elapsed>=duration)go((position+1)%3);draw();frame=requestAnimationFrame(tick)}
 buttons.forEach((b,i)=>b.onclick=()=>go(i));
 $('pause').onclick=()=>{paused=!paused;run()};
 motion.addEventListener('change',()=>{paused=motion.matches;run()});
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;run()}).observe(hero);
 document.addEventListener('visibilitychange',run);
 const selected=Number(new URLSearchParams(location.search).get('scene'));if([1,2].includes(selected))go(selected);
 $('langBtn').addEventListener('click',()=>{const u=new URL($('langBtn').href);if(position)u.searchParams.set('scene',position);else u.searchParams.delete('scene');$('langBtn').href=u.href});
 run();
}
if($('topics')){
 const inp=$('query'), rows=[...document.querySelectorAll('.resource')];
 function filter(){let n=0;for(const r of rows){r.hidden=!r.textContent.toLowerCase().includes(inp.value.trim().toLowerCase());if(!r.hidden)n++}
 $('noResults').hidden=n!==0}
 inp.oninput=filter;$('clearSearch').onclick=()=>{inp.value='';filter();inp.focus()}
}
if($('planner')){
 const form=$('planner');
 function evaluatePlan(){
 const entries=[...form.querySelectorAll('input:checked')];
 const ready=entries.length===5;
 $('recommendation').hidden=false;
 $('recommendation').textContent=ready?(cn?'建议安排企业主初谈。请带着最想解决的一个问题，先讨论家庭、企业与股权交接中最紧迫的一项。':'A business owner call may be useful. Bring one pressing question about your family, company or ownership transition.'):(cn?'建议先看企业运营清单。尚未确定的项目可以留到初谈时讨论，您也可以直接预约。':'Start with the operations checklist. You can discuss open questions on a call or schedule directly.');
 $('guideLink').href=ready?form.dataset.owner:form.dataset.operations;
 $('guideLink').textContent=ready?(cn?'查看企业主保障清单':'View owner checklist'):(cn?'查看企业运营清单':'View operations checklist');
 $('guideLink').hidden=false;$('recommendation').focus()
 }
 form.onsubmit=e=>{e.preventDefault();evaluatePlan()};form.onchange=form.onreset=()=>{$('guideLink').hidden=$('recommendation').hidden=true}
}
