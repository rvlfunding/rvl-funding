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
assert.equal(createHash('sha256').update(source).digest('hex'),'5e6c2e7d1872b881e60f995cdae9cba87fad0b470ebd452c23944afb7c6e9458');
const files=Object.entries(JSON.parse(source));
assert.equal(files.length,21);
for(const [name,original] of files) {
  assert.ok(!name.includes('..') && !name.includes('\\') && !path.isAbsolute(name));
  let content=original;
  if(name.endsWith('college-savings-calculator/index.html')){
    const note=name.includes('/zh/')?'内部沙盒测试 · 仅用模拟数据和测试卡，不会实际扣款':'Sandbox preview · Use sample data and test cards only. No real charges.';
    content=content.replace('<main id="college">','<main id="college"><div role="note" style="padding:12px 20px;background:#f3eddc;color:#122746;font:600 15px/1.45 system-ui;text-align:center">'+note+'</div>');
    assert.ok(content.includes(note));
  }
  fs.mkdirSync(path.dirname(name),{recursive:true});
  fs.writeFileSync(name,content);
}
console.log('Prepared 21 reviewed files for RVL calculator sandbox QA.');
