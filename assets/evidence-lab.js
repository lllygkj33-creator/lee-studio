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

(() => {
  'use strict';
  const root=document.querySelector('#walls');
  if(!root)return;
  const find=s=>root.querySelector(s);
  const put=(id,value)=>{find('#w-'+id).textContent=value};
  const setButtons=(key,index)=>root.querySelectorAll('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset[key]===index)));
  const records=[
    {name:'用户评论',mass:1,p:[2,97,1],zh:'“我从客厅走到卧室，隔了两堵墙，画面就开始卡。”',
      en:'The picture started freezing when I walked into the bedroom behind two walls.',
      why:'她遇到了问题，值得我们去测。可她没量过距离，也没参加 W1。靠这条评论，算不出 40%。'},
    {name:'技术资料',mass:2,p:[3,96,1],zh:'“混凝土墙可能缩短无线设备的有效连接距离。”',
      en:'Concrete walls can reduce the usable range of wireless devices.',
      why:'这份资料能解释为什么距离可能变短。至于这台设备究竟少了几米，资料里没写。来源再权威，也只能证明它说过的那部分。'},
    {name:'售后工单',mass:1,p:[1,98,1],zh:'“一位 X 型号用户反馈，隔墙使用时偶尔断连。”',
      en:'One model X owner reported intermittent disconnections through walls.',
      why:'型号对上了。可断了几次和最远能连多少米，是两个问题。工单里没有前后两次距离。'},
    {name:'实验原表',mass:6,p:[97,2,1],zh:'“W1，X 型号。加入两堵混凝土墙后，最远连接距离从 20 米降至 12 米，缩短 40%。”',
      en:'In W1, adding two concrete walls reduced the maximum range of model X from 20 m to 12 m, a 40% drop.',
      why:'同一台、同一次、同样的两堵墙。少了 8 米，8 ÷ 20 = 40%。可以写这一次的结果，不能承诺每个家庭都一样。'},
    {name:'复核单',mass:6,p:[1,2,97],zh:'“W1，X 型号。加入两堵混凝土墙后，最远连接距离从 20 米降至 16 米，缩短 20%。”',
      en:'In W1, adding two concrete walls reduced the maximum range of model X from 20 m to 16 m, a 20% drop.',
      why:'说的是 W1 同一项测量。结束距离一个写 12 米，一个写 16 米。两份结果对不上，先查原始记录。'},
    {name:'复核单',p:[1,97,2],zh:'“W2，X 型号。加入两堵混凝土墙后，最远连接距离从 20 米降至 16 米，缩短 20%。”',
      en:'In W2, adding two concrete walls reduced the maximum range of model X from 20 m to 16 m, a 20% drop.',
      why:'这是另一次测试。W2 缩短 20%，W1 仍可能缩短 40%。没有直接证据说 W1 写错了。'}
  ];
  const pct=n=>Number((n*100).toFixed(1))+'%';
  function bar(label,value,bold=false){
    return '<div class="w-bar'+(bold?' w-max':'')+'"><span>'+label+'</span><i><em style="width:'+pct(value)+'"></em></i><b>'+pct(value)+'</b></div>';
  }
  function choose(i,other=0){
    const row=records[i+other], winner=row.p.indexOf(Math.max(...row.p));
    const names=['支持','中立','冲突'];
    setButtons('library',i);setButtons('test',other);
    find('#w-options').hidden=i!==4;
    put('source','证据 · '+row.name);put('quote',row.zh);put('en',row.en);
    put('label',names[winner]);put('why',row.why);
    find('#w-probs').innerHTML=names.map((name,j)=>bar(name,row.p[j]/100,j===winner)).join('');
  }
  function collect(step){
    setButtons('stage',step);
    const items=records.slice(0,3+step),sum=items.reduce((s,r)=>s+r.mass,0);
    const aggregate=i=>items.reduce((s,r)=>s+r.mass*r.p[i],0)/(100*sum);
    const support=aggregate(0),conflict=aggregate(2);
    // Illustrative coefficients only. Other factors are held fixed for this comparison.
    const z=6.25*support-9*conflict-1.43, score=1/(1+Math.exp(-z));
    put('inbox',[
      '评论、技术资料和售后工单都提到了隔墙问题。还没有人量出少了几米。',
      '多了一张 W1 实验原表。20 米变成 12 米，这回可以拿计算器核对了。',
      '复核人员也发来了 W1 记录。同一次测量，他们写的是 16 米。先别选对自己有利的那份。'
    ][step]);
    find('#w-totals').innerHTML=bar('支持度',support)+bar('冲突度',conflict);
    put('score',score.toFixed(2));
    put('action',['先不写 40%。可以写“混凝土墙可能缩短连接距离”。','核实原表后，可以写“本次 W1 测试中，最远连接距离缩短了 40%”。','暂停使用这个数字，查清原始读数和版本。哪怕再有十条用户评论，也解决不了 12 米与 16 米的分歧。'][step]);
    find('#w-table').innerHTML=items.map(r=>'<tr><td>'+r.name+'</td><td>'+r.mass+' / '+sum+' = '+pct(r.mass/sum)+'</td><td>'+r.p[0]+'%</td><td>'+r.p[2]+'%</td></tr>').join('');
    const r=items[items.length-1], axis=step===2?2:0;
    put('example','比如，'+r.name+'占 '+pct(r.mass/sum)+'，它的'+(axis?'冲突':'支持')+'概率是 '+r.p[axis]+'%。乘起来给'+(axis?'冲突度':'支持度')+'贡献了 '+Number((r.mass*r.p[axis]/sum).toFixed(2))+' 个百分点。');
    put('formula','演示计算　z = 6.25 × '+support.toFixed(4)+' − 9 × '+conflict.toFixed(4)+' − 1.43 ≈ '+z.toFixed(3)+'。用 Sigmoid 换算，R = 1 ÷ (1 + exp(−z)) ≈ '+score.toFixed(2)+'。');
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if('library' in b.dataset)choose(+b.dataset.library);
    if('test' in b.dataset)choose(4,+b.dataset.test);
    if('stage' in b.dataset)collect(+b.dataset.stage);
  });
  choose(0);collect(0);
})();
