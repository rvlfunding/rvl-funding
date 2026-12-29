// Standalone QA branch only. Preserve the reviewed source paths when uploaded through GitHub's web interface.
// The report and secrets are supplied separately, never committed. Do not merge this build wrapper into main.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
assert.equal(process.env.VERCEL_ENV,'preview','Only a preview deployment is allowed');
assert.equal(process.env.VERCEL_GIT_COMMIT_REF,'college-report-399-preview','Use the sandbox branch only');
assert.ok(!process.env.RVL_COLLEGE_PAYMENTS || process.env.RVL_COLLEGE_PAYMENTS==='test');
assert.ok(!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.startsWith('rk_test_'));
const source=fs.readFileSync('college-preview-files.json');
assert.equal(createHash('sha256').update(source).digest('hex'),'48d08af802d7d92800faec87ec2123a8634bab2ccd58bed8728e480ef23e13c1');
const files=Object.entries(JSON.parse(source));
assert.equal(files.length,21);
for(const [name,original] of files) {
  assert.ok(!name.includes('..') && !name.includes('\\') && !path.isAbsolute(name));
  let content=original;
  if(name.endsWith('college-savings-calculator/index.html')){
    const zh=name.includes('/zh/');
    const note=zh?'内部沙盒 · 仅用测试卡，不会实际扣款':'Sandbox · Test cards only. No real charges.';
    const banner='<div role="note" style="display:flex;align-items:center;justify-content:center;gap:6px 16px;flex-wrap:wrap;padding:10px 15px;color:#122746;background:#f3eddc;font:600 14px/1.45 system-ui;text-align:center">'+note+
      '<button type="button" id="ccTry" disabled style="padding:9px 17px;font:inherit;cursor:pointer;border:1px solid #122746;border-radius:24px;background:#122746;color:white;">'+(zh?'体验付款':'Try checkout')+'</button></div>';
    content=content.replace('<main id="college">','<main id="college">'+banner)
      .replace('RVL FUNDING INC.</div><h2 id="ccBuyTitle">','RVL FUNDING INC. · '+(zh?'模拟付款':'SANDBOX')+'</div><h2 id="ccBuyTitle">')
      .replace('/assets/college.js"','/assets/college.js?qa=phone1"');
    assert.ok(content.includes('id="ccTry"') && content.includes('qa=phone1'));
  }
  // Only the preview branch can start another practice order. The original
  // access check, hosted Checkout, payment verification and PDF are unchanged.
  if(name.endsWith('/college/access/route.ts')){
    content+=`
export async function POST(req: NextRequest) {
  const c = config(req);
  if (!c || c.live || process.env.VERCEL_ENV !== 'preview' ||
      process.env.VERCEL_GIT_COMMIT_REF !== 'college-report-399-preview' ||
      req.headers.get('origin') !== c.origin || req.headers.get('x-rvl-practice') !== 'checkout')
    return json({error:'disabled'},403);
  try {
    const ticket=readTicket(req,c);
    if(ticket?.session){
      const previous=await verify(c,ticket);
      if(previous.state==='pending')return json({error:'pending'},409);
      if(previous.state==='open')return json({enabled:true,unlocked:false,resuming:true});
    }
    return fresh(json({enabled:true,unlocked:false}),c);
  } catch {return json({error:'verification_unavailable'},503)}
}
`;
  }
  if(name.endsWith('/assets/college.js')){
    const practice=`
  const tryButton=get('ccTry');
  const practice=!checkoutReturn && new URLSearchParams(location.search).get('trial')==='checkout';
  if(practice)history.replaceState(null,'',location.pathname);
  function syncPractice(){
    tryButton.disabled=!ready||!payEnabled||busy||verifyFailed;
    tryButton.textContent=unlocked?t('重新体验付款','Try checkout again'):t('体验付款 · US$3.99','Try checkout · US$3.99');
  }
  tryButton.addEventListener('click',()=>{
    if(tryButton.disabled)return;
    if(!unlocked){showCheckout();return}
    if(!confirm(t('重新开始模拟购买？当前浏览器将回到未付款状态，已下载的 PDF 不受影响。','Restart this sandbox purchase? Access will reset in this browser. Saved PDFs will remain available.')))return;
    try{saveInputs()}catch{}
    location.assign(location.pathname+'?trial=checkout');
  });
`;
    content=content.replace('  async function init(){',practice+'  async function init(){')
      .replace("fetch('/api/college/access',{cache:", "fetch('/api/college/access',{...(practice?{method:'POST',headers:{'X-RVL-Practice':'checkout'}}:{}),cache:")
      .replace('finally{ready=true;if(!unlocked)render();if(modal.open)showCheckout()}',
        'finally{ready=true;if(!unlocked)render();syncPractice();if(modal.open||(practice&&!unlocked))showCheckout()}')
      .replace('finally{busy=false}', 'finally{busy=false;syncPractice()}')
      .replace("    if(!modal.open)modal.showModal();", `    if(ready&&payEnabled&&!verifyFailed){
      notice.textContent=t('选择银行卡，使用测试卡 4242 4242 4242 4242，有效期 12/34，安全码 123。请勿使用真实卡。','Choose Card. Test card 4242 4242 4242 4242, expiry 12/34, CVC 123. No real cards.')+(resuming?t(' 继续原测试订单。',' Resume the same test order.'):'');
      payBtn.textContent=t('前往 Stripe 模拟付款 · US$3.99','Try Stripe checkout · US$3.99');
    }
    if(!modal.open)modal.showModal();`);
    assert.ok(content.includes('X-RVL-Practice') && content.includes('practice&&!unlocked') && content.includes('Try Stripe checkout'));
  }
  fs.mkdirSync(path.dirname(name),{recursive:true});
  fs.writeFileSync(name,content);
}
console.log('Prepared 21 reviewed files for RVL calculator sandbox QA.');
