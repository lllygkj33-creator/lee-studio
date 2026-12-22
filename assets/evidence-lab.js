(() => {
  'use strict';
  const root = document.querySelector('#evidence');
  const find = selector => root.querySelector(selector);
  const names = ['支持','中立','冲突'];
  const claims = [
    ['The A17 log records the number of disconnections over exactly ten minutes per room.', 'A17 表记录了每个房间恰好 10 分钟内的断连次数。'],
    ['The A17 log records the number of disconnections over exactly five minutes per room.', 'A17 表记录了每个房间恰好 5 分钟内的断连次数。'],
    ['All baby monitor tests must last ten minutes per room.', '所有婴儿监视器测试都必须每个房间测 10 分钟。']
  ];
  // Fixture scores are illustrative. Each row holds one vector of logits per hypothesis.
  const sources = ['内部测试','质检复核','外部资料','用户反馈'];
  const records = [
    ['T1',0,0.97,12,'A17 · 测试原表',
      'For A17, we counted dropouts in each room for exactly ten minutes per room.',
      'A17 在每个房间都恰好测了 10 分钟，统计断连次数。',
      [[4,1,0],[0,1,4],[0,4,1]],
      ['编号、房间、时长和指标都对得上。这里的 dropouts 和 disconnections 都指断连。','同一份 A17 的同一段观察，一边写恰好 10 分钟，一边写恰好 5 分钟，无法同时成立。']],
    ['T2',0,0.90,482,'旧版 · 测试模板','The old template used a ten-minute window.','旧模板用 10 分钟作为观察时长。'],
    ['Q1',1,0.95,9,'A17 · 复核单',
      'The only observation in each room in log A17 lasted exactly five minutes. Dropouts were counted.',
      'A17 每个房间只有一次观察，恰好 5 分钟，统计了断连次数。',
      [[0,1,4],[4,1,0],[0,4,1]],
      ['复核单说的也是 A17。唯一一次观察只持续 5 分钟，和原句写的 10 分钟直接冲突。','同一份表、同一个时长、同一个指标。这张复核单支持 5 分钟，但还得处理它和原表的分歧。']],
    ['Q2',1,0.78,8,'A17 · 设备清单',
      'A17 used a single monitor in every room.','A17 在各房间使用同一台监视器。',
      [[0,4,0],[0,4,0],[0,4,0]],['只知道用了哪台设备，没说测多久，也没说记什么。']],
    ['E1',2,0.94,21,'B06 · 第三方报告',
      'In trial B06, testers counted disconnections for exactly five minutes per room.',
      'B06 测试每个房间恰好测了 5 分钟，记录断连次数。',
      [[0,4,1],[1,4,0],[0,4,1]],
      ['B06 测了 5 分钟，A17 完全可能测 10 分钟。两份记录可以同时为真。','即使时长一样，B06 的记录也不能证明 A17 做了什么。']],
    ['E2',2,0.82,63,'SERP · 使用指南',
      'Test the signal in different rooms to find weak spots.','请在不同房间测试信号，找出信号弱的位置。',
      [[1,4,0],[1,4,0],[0,4,0]],['只提了换房间，没写 A17 的时长和记录方式。']],
    ['U1',3,0.86,24,'售后 · 用户工单',
      'The connection dropped twice in my bedroom last night.','昨晚在我的卧室里断连了两次。',
      [[0,4,0],[0,4,0],[0,4,0]],['用户说的是自家经历。它能解释为什么值得测断连次数，无法证明 A17 的测试过程。']],
    ['U2',3,0.72,44,'Reddit · 使用体验',
      'I checked the signal in the nursery and the kitchen.','我在婴儿房和厨房都试了信号。',
      [[0,4,0],[0,4,0],[0,4,0]],['作者提到两个房间，没有给出这份记录表的任何数据。']]
  ].map(([id,source,score,age,title,en,zh,logits,reasons])=>({id,source,score,age,title,en,zh,logits,reasons}));
  let checked = [true,true,true,true], k=1, selected='T1', mode=0, narrow=false;
  const yes = x => x ? 'true' : 'false';
  const probabilities = row => {
    const values=row.logits[mode].map(x=>Math.exp(x));
    const total=values.reduce((a,b)=>a+b,0);
    return values.map(x=>x/total);
  };
  const winner = p => p.indexOf(Math.max(...p));
  function paint(){
    const top=[], candidates=records.filter(r=>checked[r.source]&&(!narrow||/ten[ -]minutes?/i.test(r.en)));
    find('#extra').hidden=!narrow;
    find('#hint').textContent=narrow?'现在只收带 ten minutes 或 ten-minute 的片段。复核单 Q1 写了 5 分钟，检索时就被挡掉了，后面的 NLI 根本看不到它。':'先找和测试有关的片段，允许结果出现不同的时长。试试右边的限制，再看看 Q1 还在不在。';
    root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',yes(Boolean(+b.dataset.filter)===narrow)));
    sources.forEach((name,i)=>{
      const list=candidates.filter(r=>r.source===i).sort((a,b)=>b.score-a.score);
      top.push(...list.slice(0,k));
      find('[data-source="'+i+'"]').checked=checked[i];
    });
    const valid=top.filter(r=>r.age<=365);
    const skipped=top.filter(r=>r.age>365);
    find('#pool').textContent=candidates.length+' 段命中 → 各库取前 '+k+' 条，共 '+top.length+' 段 → 去掉 '+skipped.length+' 段过期资料 → '+valid.length+' 段交给 NLI';
    find('#ranks').innerHTML=candidates.map(r=>'<div><b>'+r.id+' · '+r.title+'</b><span>'+r.score.toFixed(2)+'</span><small>'+r.age+' 天前 · '+(!top.includes(r)?'排名靠后':skipped.includes(r)?'已过期':'送去核对')+'</small></div>').join('') || '没有命中。尝试放宽条件或勾选其他资料库。';
    root.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',yes(+b.dataset.k===k)));
    root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',yes(+b.dataset.mode===mode)));
    const chosen=valid.find(r=>r.id===selected)||valid[0];
    if(chosen)selected=chosen.id;
    find('#hits').innerHTML=valid.map(r=>'<button data-id="'+r.id+'" aria-pressed="'+yes(r===chosen)+'">'+r.id+' · '+r.title+'</button>').join('');
    find('#work').hidden=!chosen;
    find('#nohits').hidden=!!chosen;
    if(!chosen)return;
    const p=probabilities(chosen), win=winner(p);
    find('#origin').textContent=chosen.id+' · '+chosen.title+'　检索相似度 '+chosen.score.toFixed(2);
    find('#e-en').textContent=chosen.en;
    find('#e-zh').textContent=chosen.zh;
    find('#v-en').textContent=claims[mode][0];
    find('#v-zh').textContent=claims[mode][1];
    find('#answer').textContent=names[win]+'　'+(mode===2?'某次怎么测，和所有人按规定必须怎么测，是两个问题。就算有人只测了 5 分钟，也可能是他没有遵守规定。需要另查适用的正式规范。':chosen.reasons[mode]||chosen.reasons[0]);
    find('#scores').innerHTML=p.map((v,i)=>'<div class="meter'+(i===win?' best':'')+'"><span>'+names[i]+'</span><i><em style="width:'+100*v+'%"></em></i><b>'+(v*100).toFixed(1)+'%</b></div>').join('');
    const logits=chosen.logits[mode], exps=logits.map(x=>Math.exp(x));
    find('#math').textContent='按支持、中立、冲突的顺序，模拟原始分为 '+logits.join('、')+'。分别算 e 的对应次方，得到 '+exps.map(x=>x.toFixed(2)).join('、')+'。三项相加约为 '+exps.reduce((a,b)=>a+b).toFixed(2)+'。用每项除以总和，就得到上面的三条。比如“'+names[win]+'”约占 '+exps[win].toFixed(2)+' ÷ '+exps.reduce((a,b)=>a+b).toFixed(2)+' ≈ '+(p[win]*100).toFixed(1)+'%。';
    const groups=names.map((name,i)=>valid.filter(r=>winner(probabilities(r))===i).map(r=>r.id));
    find('#tally').innerHTML=names.map((name,i)=>'<div>'+name+'<b>'+ (groups[i].join('、')||'—')+'</b></div>').join('');
    find('#action').textContent=mode===2?'先删去“所有”和“必须”。要做强制性要求的判断，需重新围绕适用范围与正式规范检索。':
      groups[0].length&&groups[2].length?'先别定时长。两份 A17 材料互相打架，回查原始时间戳和版本。先写两边都能确认的部分，“A17 按房间统计了断连次数。”':
      groups[2].length?'发现直接冲突。先暂停使用这句，核对记录编号和版本。':
      groups[0].length?'当前材料支持这一份记录的做法。核实来源、版本后再引用，不能把单次做法写成通用要求。':'现有片段都没有回答这个问题。找 A17 原始记录或暂时去掉具体时长。';
  }
  root.addEventListener('change',e=>{
    const b=e.target;
    if(b.hasAttribute('data-source')){checked[+b.dataset.source]=b.checked;paint()}
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if('filter' in d)narrow=Boolean(+d.filter);
    if('reset' in d){narrow=false;checked=[true,true,true,true];mode=0;k=1;selected='T1'}
    if('k' in d)k=+d.k;
    if('mode' in d)mode=+d.mode;
    if('id' in d)selected=d.id;
    paint();
    if('id' in d)find('[data-id="'+selected+'"]').focus({preventScroll:true});
  });
  paint();
})();
