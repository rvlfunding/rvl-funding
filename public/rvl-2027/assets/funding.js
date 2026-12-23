(() => {
  const cn = document.documentElement.lang === 'zh-Hans';
  const money = new Intl.NumberFormat(cn ? 'zh-CN' : 'en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
  for (const form of document.querySelectorAll('[data-funding]')) {
    const fields = Array.from(form.querySelectorAll('input'));
    const result = form.querySelector('output');
    const clear = () => {result.textContent='';result.hidden=true};
    form.addEventListener('input',clear);
    form.addEventListener('reset',clear);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const values = fields.map(field=>field.valueAsNumber);
      const [outflow, income, months, extra, ready] = values;
      const buyer = form.dataset.funding==='buyer';
      const sub = buyer ? outflow : Math.max(0,outflow-income)*months + extra;
      const funds = buyer ? income : ready;
      const gap = Math.max(0,sub-funds);
      result.textContent = cn
        ? '估算支出 '+money.format(sub)+'，可用资金 '+money.format(funds)+'，资金缺口 '+money.format(gap)+'。'
        : 'Estimated need '+money.format(sub)+'. Available funds '+money.format(funds)+'. Funding gap '+money.format(gap)+'.';
      result.hidden=false;
    });
  }
})();
