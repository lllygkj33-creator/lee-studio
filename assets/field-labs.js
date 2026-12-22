(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const put = (id, value) => { el(id).textContent = value; };
  const pct = v => Number((100 * v).toFixed(1)) + '%';
  const sum = a => a.reduce((s, v) => s + v, 0);
  const dot = (a, b) => sum(a.map((x, i) => x * b[i]));
  const normalize = a => a.map(x => x / sum(a));
  const colors = ['var(--blue)', '#5176d4', '#7292d8'];
  const claim = 'In T1, the battery powered the camera for 9 hours with night vision on.';
  function explain(id, kind, text) {
    el(id).dataset.kind = kind;
    put(id, text);
  }
  function choose(group, onChange) {
    const buttons = [...el(group).querySelectorAll('button')];
    function select(index) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
      onChange(index);
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
    select(0);
  }
  // Values here come from fixed demonstration data, never from form input.
  function meters(id, rows) {
    el(id).innerHTML = rows.map(([label, v, value, color]) =>
      '<div class="meter"><span>'+label+'</span><div><i style="width:'+(v*100)+'%;background:'+color+'"></i></div><strong>'+value+'</strong></div>'
    ).join('');
  }
  function stack(label, v) {
    return '<div class="stack"><span>'+label+'</span><div><b style="width:'+v*100+'%">'+pct(v)+'</b><span>'+pct(1-v)+'</span></div></div>';
  }
  choose('extract', i => {
    const results = [
      ['note', '先别入库。It 指谁？9 小时是开着夜视，还是关着夜视？如果只搜到这一句，写手还得猜。'],
      ['good', '可以送去初筛。A2 写清了测试编号、供电对象、开启夜视和 9 小时。保存时再把它连回文章 A 的 P03。'],
      ['bad', '把范围说大了。原文只说 T1 这一次测试。“所有相机”需要额外证据，不能从一次测试推出。']
    ];
    explain('extract-answer', ...results[i]);
  });
  choose('parse', i => {
    const sentences = [claim, claim.replace('the battery ', ''), claim.replace('the camera ', ''), claim.replace('9 hours','12 hours')];
    put('parse-sentence', sentences[i]);
    const rows = [
      ['中心动作', 'powered', '供电 · root'],
      ['谁供电', i === 1 ? '' : 'battery', '主语 · nsubj'],
      ['给谁供电', i === 2 ? '' : 'camera', '宾语 · obj']
    ];
    el('parse-grid').innerHTML = rows.map(([label, word, role]) =>
      '<tr><td>'+label+'</td><td>'+(word || '<b class="missing">缺失</b>')+'</td><td>'+role+'</td></tr>'
    ).join('');
    const results = [
      ['good','结构通过。电池给相机供电，动作两端都有人或物。再试试“只改数字”。'],
      ['bad','缺主语。知道相机收到了电，却没说谁在供电。回 P03 找到 the battery。'],
      ['bad','缺宾语。这里的 powered 需要说明给谁供电。for 9 hours 回答了多久，补不上这个空缺。'],
      ['note','结构依然通过。改时长没改变主干，原文有没有说 12 小时，要交给第 03 段。']
    ];
    explain('parse-answer', ...results[i]);
  });
  choose('nli', i => {
    const cases = [
      [claim.replace('9 hours','12 hours'), [.01,.02,.97], 'bad', '冲突。12 小时对应关夜视。现在问的是开夜视，同一测试明确写了 9 小时。'],
      [claim, [.97,.02,.01], 'good', '支持。T1、开启夜视、9 小时都对得上。模拟支持概率 0.97，超过示例门槛 0.85。'],
      [claim.replace('camera for','camera recording in 4K for'), [.03,.96,.01], 'note', '中立。9 小时有出处，4K 没有。先去掉画质条件或另找证据，不能把这句话整句通过。']
    ];
    const [sentence, prob, kind, message] = cases[i];
    put('nli-sentence',sentence);
    meters('nli-bars',prob.map((p,j) => [['支持','中立','冲突'][j],p,pct(p),['var(--green)','var(--gray)','var(--red)'][j]]));
    explain('nli-answer',kind,message);
  });
  choose('vectors', i => {
    const question = 'How long does the camera run with night vision '+(i?'off':'on')+'?';
    const query = i ? [.5,.1,.8,.2] : [.9,.5,.3,.1];
    const claims = [['A1　关闭',[.6,.1,.7,.3]],['A2　开启',[.8,.4,.4,.2]]];
    const pairs = claims.map(([name,v]) => ({name,v,similarity:dot(query,v)/(Math.hypot(...query)*Math.hypot(...v))}));
    pairs.sort((a,b) => b.similarity-a.similarity);
    const {name,v,similarity} = pairs[0];
    put('vec-question',question);
    meters('vec-bars',pairs.map((p,j) => [p.name,p.similarity,p.similarity.toFixed(2),j?'var(--gray)':'var(--blue)']));
    explain('vec-answer','good','先看 '+name.slice(0,2)+'。问题问的是'+(i?'关闭夜视，A1 对应 12 小时。':'开启夜视，A2 对应 9 小时。')+'这两条原文没变，只换了问题。');
    put('vec-values',[['提问',query],...claims].map(([label,x]) => label+'　['+x.join(', ')+']').join('\n'));
    put('vec-calc','以第一名 '+name.slice(0,2)+' 为例，先把对应的数相乘再相加，'+query.map((n,k) => n+' × '+v[k]).join(' + ')+' = '+dot(query,v).toFixed(2)+'。再除以两个向量的长度之积，得到 '+dot(query,v).toFixed(2)+' ÷ (√'+dot(query,query).toFixed(2)+' × √'+dot(v,v).toFixed(2)+') ≈ '+similarity.toFixed(2)+'。');
  });
  const shares = [.7,.4,.25];
  const scenarios = [[4,2,1],[2,4,1],[3,3,1],[1,1,1]];
  choose('rank', i => {
    const votes = scenarios[i], weights = normalize(votes);
    meters('rank-bars',weights.map((v,j) => ['文章 '+ 'ABC'[j],v,pct(v),colors[j]]));
    const texts = [
      'A 排第一，4 ÷ 7 ≈ 57.1%。接着往下看，A 对样本中续航话题的贡献有多少。',
      '这次 B 排第一。A 仍有七成内容谈续航，但它的权重降到 2 ÷ 7 ≈ 28.6%。',
      '按同一个网址取平均。A 的权重为 (4/7 + 2/7) ÷ 2 = 3/7，B 也是 3/7，C 仍是 1/7。',
      '忽略排名，每篇都占 1/3。文章内容没变，统计时每篇的分量变了。'
    ];
    explain('rank-math','',texts[i]);
    el('rank-grid').innerHTML = weights.map((v,j) =>
      '<tr><td>'+'ABC'[j]+'</td><td>'+pct(shares[j])+'</td><td>'+pct(shares[j])+' × '+votes[j]+'/'+sum(votes)+' ≈ '+pct(v*shares[j])+'</td></tr>'
    ).join('');
    put('rank-total','三篇贡献相加，续航占整个样本的 '+pct(dot(weights,shares))+'。计算用未舍入的数值。');
  });
  let inside = 1, votes = scenarios[0];
  el('shares').innerHTML = stack('A1 关',.8)+stack('A2 开',.6);
  function distribute() {
    const a = (.8+.6*inside)/(1+inside);
    const values = [a,...shares.slice(1)];
    const total = dot(normalize(votes),values);
    el('a-share').innerHTML = stack('文章 A',a);
    put('within-calc','A 的续航占比 = (80% × 1 + 60% × '+inside+') ÷ '+(1+inside)+(inside===1?' = ':' ≈ ')+pct(a));
    el('combined').innerHTML = values.map((v,j) => stack('ABC'[j]+' × '+votes[j],v)).join('')+stack('总样本',total);
    put('across-calc','续航占比 = ('+values.map((v,j) => (j===0 && inside===2 ? '⅔' : pct(v))+' × '+votes[j]).join(' + ')+') ÷ '+sum(votes)+(inside===1?' = ':' ≈ ')+pct(total));
    const diff = (total-.55)*100;
    explain('distribution','', '续航 '+pct(total)+'，夜视 '+pct(1-total)+'。'+(Math.abs(diff)<.01?'这就是动画中的 55%。试着把 A2 改成两票。':'相比动画，续航占比下降了 '+Number(Math.abs(diff).toFixed(1))+' 个百分点。')+(inside===2?'A2 自己偏向续航的程度比 A1 低，所以 A2 票数增加，A 的续航占比会下降。':'')+(votes[0]===1?'三篇等权后，续航占比较高的 A 失去了排名优势。':''));
  }
  choose('within', i => {inside=i+1;distribute()});
  choose('across', i => {votes=scenarios[i?3:0];distribute()});
  choose('lookup', i => {
    el('lookup-result').innerHTML = [
      '<div class="legend"><span>续航</span><span>夜视</span></div>'+stack('S1',.55),
      '<div class="quote" lang="en"><b>S1 / A / P03 / A2</b>'+claim+'</div>',
      '<div class="quote" lang="en"><b>S1 / A / P03</b><mark>In T1</mark>, the battery powered the camera for 12 hours with night vision off and 9 hours with it on.</div>'
    ][i];
    const answers = [
      ['','查宏观分布。续航占 55%，夜视占 45%。可以用它看大纲有没有漏掉重要话题。'],
      ['good','查微观观点库。A2 指回 P03，T1 开夜视时供电 9 小时。引用时需要保留这次测试的条件。'],
      ['bad','证据不够。P03 只记录一次测试。即使再多文章讨论续航，也不能直接推到所有相机。']
    ];
    explain('lookup-note',...answers[i]);
  });
})();
