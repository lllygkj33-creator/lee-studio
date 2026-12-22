// Fixed teaching fixtures. No network, inference, storage, or publication.
(()=>{
  'use strict';
  const sum=a=>a.reduce((v,n)=>v+n,0);
  const f=(n,d=3)=>n.toFixed(d);
  const pct=n=>Number(f(n*100,1))+'%';
  const sig=z=>1/(1+Math.exp(-z));
  const logTerm=x=>x>0?x*Math.log2(x):0;
  const entropy=counts=>-sum(counts.map(n=>logTerm(n/sum(counts))))/Math.log2(3);
  const kl=(p,m)=>p.reduce((s,x,i)=>s+x*Math.log2(x/m[i]),0);
  function jsd(p,q){
    const mid=p.map((v,i)=>(v+q[i])/2);
    return (kl(p,mid)+kl(q,mid))/2;
  }
  const letters=['A','B','C'];
  const query='How do two concrete walls affect monitor X’s usable range and video stability?';
  const claims=[
    'In T2, monitor X’s usable range fell from 20 m to 12 m across two concrete walls.',
    'In T2, video freezes at the fixed observation point rose from one to three per minute across two concrete walls.',
    'Walls can reduce the usable range of a monitor.',
    'Monitor X comes in white.'
  ];
  const old=['Walls may shorten the usable range.','Room layout can affect video stability.','The receiver has a white casing.'];
  const evidence=[
    {id:'E1',source:'模拟原始记录',text:'T2, model X. Usable range measured 20 m without walls and 12 m across two concrete walls.',factors:[.8,1,.75],prob:[.95,.03,.02]},
    {id:'E2',source:'模拟独立复核',text:'Our repeat test of X found a 40% reduction in usable range across two concrete walls.',factors:[.6,1,.5],prob:[.8,.1,.1]},
    {id:'E3',source:'模拟用户评论',text:'The picture sometimes freezes behind a wall.',factors:[.4,.5,.5],prob:[.1,.82,.08]},
    {id:'E4',source:'反事实练习',text:'The T2 log says X reached 20 m both with and without the two concrete walls.',factors:[.8,1,.75],prob:[.01,.03,.96]}
  ];
  function aggregate(items){
    const raw=items.map(row=>row.factors.reduce((a,b)=>a*b,1));
    const w=raw.map(x=>x/sum(raw));
    const [s,neutral,c]=[0,1,2].map(i=>sum(items.map((item,j)=>w[j]*item.prob[i])));
    return {w,s,neutral,c,coverage:items.filter(i=>i.prob[0]>=.8).length/items.length};
  }
  const base=aggregate(evidence.slice(0,3)),H=entropy([4,0,1]);
  const inputZ=(obj,h)=>3*obj.s-2*obj.c+obj.coverage-h;
  const R=sig(inputZ(base,H));
  const delta=[.36,.4],credit=[delta[0]*R,delta[1]*.75,0,0],I=sum(credit)/4;
  const distribution=(x,y)=>(.75*x+.15*y+1e-6)/(x+y+2e-6);
  const P=[.8,.2],q=distribution(R,.75), J=jsd(P,[q,1-q]);
  const weights=[.58,.32,.20],eps=1e-6;
  const gain=(flags,k=3)=>sum(weights.map((w,i)=>i<k&&flags[i]?w:0));
  const G=gain([1,1,0])/(sum(weights)+eps);
  const scores=(g,j,i,h)=>[.5*g,.2*j,.3*i,-.1*h];
  const total=sum(scores(G,J,I,H));
  const rules={intent:.6,duplicate:.90,possibleConflict:.70,hardSimilarity:.85,hardConflict:.75,fillSupport:.75,minR:.7,minGain:.25,targetGain:.70,minScore:.35};
  function decision({intent,similarity,conflict,gain,score,reliability}){
    const causes=[];
    if(intent<rules.intent)causes.push('整体离题');
    if(similarity>=rules.hardSimilarity&&conflict>=rules.hardConflict)causes.push('同一观点高度相似且反证强，触发硬冲突');
    if(gain<rules.minGain)causes.push('未达到最低结构洞覆盖');
    if(score<rules.minScore)causes.push('总分低于最低要求');
    if(causes.length)return ['REJECT',causes.join('。')+'。先修正根本问题，再重新审核。','bad'];
    if(gain<rules.targetGain||reliability<rules.minR)return ['REWRITE','最低线已过。'+(gain<rules.targetGain?'重要关系仍有缺口，优先补测。':'关键证据偏弱，核实条件或收窄表述。'),'note'];
    return ['PASS','没有触发驳回或重写规则，关键材料达标。仅为模拟结果。','good'];
  }
  const pass={intent:.92,similarity:.64,conflict:base.c,gain:G,score:total,reliability:.75};
  const report={
    id:'T2-demo-v1',simulation:true,scope:'Fictional monitor X. Teaching only. No real measurements or model outputs.',
    query,reference_snapshot:'K2-demo',rules,
    test:{name:'T2',model:'X',conditions:'Same device, settings and usability criterion. Compare zero and two concrete walls.',
      range_m:[20,12],range_decrease_fraction:(20-12)/20,freezes_per_minute_at_fixed_point:[1,3]},
    assumptions:['Independent teaching fixtures, no production decision.','V2 uses supplied summary metrics. No hard conflict is assumed for this baseline.'],
    reliability_model:{support:3,conflict:-2,coverage:1,entropy:-1,strong_support_min:.80},
    supported_topics:['usable_range','video_freezes'],
    evidence_order:['support','neutral','conflict'],weights:base.w,
    evidence:evidence.slice(0,3),evidence_factors:['authority','freshness','relevance'],
    gaps:letters.map((id,i)=>({id,weight:weights[i],filled:i<2,subject:['两堵墙与距离','两堵墙与卡顿','金属门与距离'][i]})),
    claims:claims.map((raw,i)=>({
      id:'V'+(i+1),raw,normalized:raw,intent:[.94,.86,.78,.12][i],
      alignment:['新增候选','新增候选','冗余','离题'][i],nearest:[old[0],old[1],old[0],null][i],
      nearest_id:['C1','C2','C1',null][i],similarity:[.64,.60,.94,null][i],residual:delta[i]??null,
      topics:[[.75,.25],[.15,.85],null,null][i],
      support:[base.s,.78,null,null][i],conflict:[base.c,null,null,null][i],
      reliability:[R,.75,null,null][i],evidence:i===0?['E1','E2','E3']:[],
      note:['模拟材料，已按规则演算','支持度与可靠性为课堂给定值，未模拟逐条证据','冗余记零','离题，未查库'][i],
      gap:letters[i]&&i<2?letters[i]:null,credit:credit[i],
      action:['保留型号、墙体、距离与条件','补完整复核材料后再考虑实际使用','保留必要背景即可','移至外观介绍'][i]
    })),
    settings:{entropy_bins:[4,0,1],old_topic_share:P,new_topic_share:[q,1-q],gain_mode:'normalized',epsilon:eps,coefficients:[.5,.2,.3,-.1]},
    summary:{gain:G,ec_jsd:J,mean_credit:I,entropy:H,score:total,decision:decision(pass)[0],reason:decision(pass)[1],input:pass}
  };
  const row=(title,body)=>'<tr><th scope="row">'+title+'</th><td>'+body+'</td></tr>';
  const table=rows=>'<table class="geo-table"><tbody>'+rows.map(r=>row(...r)).join('')+'</tbody></table>';
  const quote=(v,label='英文候选句')=>'<div class="quote" lang="en"><b>'+label+'</b>'+v+'</div>';
  const answer=(v,kind='')=>'<div class="feedback" data-kind="'+kind+'">'+v+'</div>';
  const meter=(title,n,s,color='var(--blue)')=>'<div class="meter"><span>'+title+'</span><div><i style="width:'+Math.min(100,100*Math.max(0,n))+'%;background:'+color+'"></i></div><strong>'+(s??pct(n))+'</strong></div>';
  const trio=(a,labels=['支持','中立','冲突'])=>a.map((v,i)=>meter(labels[i],v,pct(v),['var(--green)','var(--gray)','var(--red)'][i])).join('');
  const mount=n=>document.getElementById('geo-lab-'+n);
  function choice(n,names,render,defaultIndex=0){
    const lab=mount(n),buttons=lab.querySelector('.switch'),out=lab.querySelector('.geo-result');
    const select=i=>{
      [...buttons.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      out.innerHTML=render(i);
    };
    names.forEach((name,i)=>{
      const btn=document.createElement('button');btn.type='button';btn.textContent=name;btn.onclick=()=>select(i);buttons.append(btn);
    });
    select(defaultIndex);
  }
  function slide(n,label,min,max,value,render){
    const lab=mount(n),controls=lab.querySelector('.switch'),out=lab.querySelector('.geo-result');
    controls.innerHTML='<label class="geo-slider">'+label+'<input type="range" min="'+min+'" max="'+max+'" value="'+value+'"><output></output></label>';
    const range=controls.querySelector('input');
    range.oninput=()=>{const v=Number(range.value);controls.querySelector('output').textContent=n===11?f(v/100,2):v;out.innerHTML=render(v)};
    range.oninput();
  }
  choice(8,['问隔墙表现','问外壳颜色'],i=>{
    const values=i?[.12,.09,.06,.98]:[.94,.86,.78,.12];
    return quote(i?'What color is monitor X?':query,'Query')+values.map((v,j)=>meter('V'+(j+1)+' '+['距离','卡顿','墙体','颜色'][j],v,f(v,2),v>=.6?'var(--blue)':'var(--gray)')).join('')+
      answer(i?'只保留 V4。原稿没有变，换了问题，筛选结果就变了。':'保留 V1、V2、V3。V4 与颜色有关，低于示例门槛 0.60。')+
      '<details><summary>查看四句英文初稿</summary>'+table(claims.map((v,j)=>['V'+(j+1),v]))+'</details>';
  });
  choice(9,['V1 可用距离','V2 卡顿','V3 墙体影响'],i=>{
    const values=[[.64,.41,.36],[.32,.60,.21],[.94,.48,.29]][i];
    return quote(claims[i])+[0,1,2].sort((a,b)=>values[b]-values[a]).map((k,j)=>meter('C'+(k+1),values[k],f(values[k],2),j?'var(--gray)':'var(--blue)')).join('')+
      table(old.map((s,j)=>['C'+(j+1),s]))+answer(['C1 最近，只提到一般的墙体影响。','C2 最近，但没给出每分钟的卡顿次数。','C1 几乎说了同一件事。先标记，下一步分组。'][i]);
  });
  const bucket=s=>s>=.9?'冗余':s>=.7?'冲突候选':'新增候选';
  choice(10,['小明买车','只加一个否定词','补充条件','V1 新数据'],i=>{
    const a='Xiaoming bought a red car.';
    const [u,v,s,relation,note]=[
      [a,'The car Xiaoming bought was red.',.96,'支持','可以作为背景，不给新增奖励。'],
      [a,'Xiaoming did not buy a red car.',.94,'冲突','只看相似度会漏掉否定。退回核查，不能直接作为重复句处理。'],
      [old[0],'Two concrete walls can shorten the range of X.',.83,'中立','旧句没限定 X 和两堵混凝土墙。需要别的证据。'],
      [old[0],claims[0],.64,'中立','旧句无法推出具体读数。先算差值，再查测试材料。']
    ][i];
    return quote(u,'旧句')+quote(v,'新句')+'<div class="split"><div><b>相似度分区 · '+f(s,2)+'</b><strong>'+bucket(s)+'</strong></div><div><b>额外 NLI 复核</b><strong>'+relation+'</strong></div></div>'+answer(note,i===1?'bad':'');
  });
  slide(11,'最高相似度',0,100,83,v=>{
    const s=v/100;
    return meter('相似度',s,f(s,2))+meter('差值',1-s,f(1-s,2),'var(--green)')+answer(bucket(s)+'　·　1 − '+f(s,2)+' = '+f(1-s,2)+'。'+(v<70?'保存这个差值，仍须查证。':v<90?'先复核，差值暂不算贡献。':'冗余初筛，新增贡献记零。'));
  });
  choice(12,evidence.map(r=>r.id+' '+r.source),i=>{
    const item=evidence[i];
    return quote(claims[0],'候选句 V1')+quote(item.text,item.id+' · 模拟材料')+trio(item.prob)+answer(['支持。原始读数能复算出降幅。','支持。同样条件下的复核也报告 40%。','中立。提到卡顿，没测可用距离。','冲突。假设相同记录写成前后都为 20 米，必须先去核查原始记录。'][i],['good','good','note','bad'][i]);
  });
  choice(13,['三份都在','移除 E1','只有短评'],i=>{
    const items=evidence.slice(i,3),m=aggregate(items);
    return table(items.map((r,j)=>[r.id,'分量 '+pct(m.w[j])+' × 支持 '+pct(r.prob[0])+' ≈ '+f(m.w[j]*r.prob[0])]))+trio([m.s,m.neutral,m.c])+
      answer('加权支持 '+f(m.s)+'，冲突 '+f(m.c)+'。'+['三份材料作为下一步基准。','剩余两份按 3 比 1 重新分。','中立很高，不能从这份反馈推出具体读数。'][i]);
  });
  choice(14,['四份结论相同','五份分歧大','五次都不知道','五次都不推荐'],i=>{
    const counts=[[4,0,1],[2,2,1],[0,0,5],[5,0,0]][i];
    return counts.map((n,j)=>meter(['不推荐','推荐','不确定'][j],n/5,n+' 份',['var(--blue)','var(--green)','var(--gray)'][j])).join('')+
      answer('语义熵 H ≈ '+f(entropy(counts))+'。'+['还有一份觉得信息不足，回看差异。','先核对场景和证据，暂缓推荐。','稳定地缺少资料，先补测。','五份意见相同，仍要查证据。'][i]);
  });
  choice(15,['基准证据','只剩评论','增加分歧','强反证替换'],i=>{
    const m=[base,aggregate([evidence[2]]),base,aggregate([evidence[3]])][i],h=i===2?entropy([2,2,1]):H;
    const z=inputZ(m,h),r=sig(z);
    return table([['支持 / 冲突',f(m.s)+' / '+f(m.c)],['覆盖 / 熵',f(m.coverage)+' / '+f(h)],['原始分','3 × '+f(m.s)+' − 2 × '+f(m.c)+' + '+f(m.coverage)+' − '+f(h)+' ≈ '+f(z)]])+meter('可靠性',r,f(r))+
      answer('0.36 × '+f(r)+' ≈ '+f(.36*r)+'。'+(r>=.70?'达到本例可靠性门槛。':'这只是算术乘积，可靠性未过门槛，暂不进入宏观分布。'),r>=.7?'good':'bad');
  });
  choice(16,['保留 V1、V2','只留 V1','只留 V2','均未达标'],i=>{
    if(i===3)return answer('没有可比的新分布。等补齐证据再计算，不能拿零分布凑一个差异。','note');
    const u=distribution(i===2?0:R,i===1?0:.75);
    const belt=(name,v)=>'<div class="stack"><span>'+name+'</span><div><b style="width:'+pct(v)+'">'+pct(v)+'</b><span>'+pct(1-v)+'</span></div></div>';
    return '<div class="legend"><span>距离</span><span>卡顿</span></div>'+belt('旧库',.8)+belt('新稿',u)+belt('中点',(.8+u)/2)+answer('EC-JSD ≈ '+f(jsd(P,[u,1-u]))+'。'+['两条材料都过了筛选。','只剩强调距离的句子，重心更接近旧库。','只剩强调卡顿的句子，差异变大，但丢掉了距离的证据。'][i])+
      '<details><summary>点开核对两个差异值</summary>'+table([['旧库到中点',f(kl(P,[(.8+u)/2,1-(.8+u)/2]),4)],['新稿到中点',f(kl([u,1-u],[(.8+u)/2,1-(.8+u)/2]),4)],['两个数取平均',f(jsd(P,[u,1-u]),4)]])+'<small>每一边的 KL 算法相同。每个话题的份额先除以中点中对应的份额，取以 2 为底的对数，再乘回该话题的份额。最后把两个话题的结果加起来。</small></details>';
  });
  choice(17,['只读记录 A','再读记录 B','加入候选稿 T2'],i=>{
    const rows=[['A / P04','The indoor test of another model used two concrete walls.'],['B / P07','An indoor trial measured the usable range of monitor X.'],['T2 / V1',claims[0]]];
    return table(rows.slice(0,i+1))+'<div class="geo-graph"><span>两堵墙</span><b>—</b><span>室内测试</span><b>'+(i?'—':'　')+'</b><span>X 距离</span></div>'+
      answer(['只画“墙与室内测试”这一条边，X 还没有连入。','同属室内测试，但没有直接证明这两堵墙与 X 距离的关系。','候选稿给了一条直接关系。先单独标为待核验，旧图的边没有增减。'][i]);
  });
  choice(18,['两端关系较近','换一组向量','旧库已有直接关系'],i=>{
    const v=i===1?[-.5,.7]:[1.2,1], z=sum(v),s=sig(z);
    return table([['向量','[1, 1] 与 ['+v.join(', ')+']'],['点积','1 × ('+v[0]+') + 1 × '+v[1]+' = '+f(z,1)]])+meter('链接分',s,f(s))+
      answer(i===2?'旧图已有边。就算分数高，也不属于缺口。':s>=.80?'达到 0.80，列为候选。还没有证明关系成立。':'未达到 0.80。先查其他更有希望的问题。');
  });
  slide(19,'同时提到两端的旧文章数',0,10,1,n=>{
    const idf=Math.max(0,Math.log(10/(n+1))),w=.9*.5*.8*idf;
    const sorted=[w,.32,.2].map((v,j)=>[letters[j],v]).sort((a,b)=>b[1]-a[1]);
    return table([['稀缺项','max(0, ln(10 ÷ '+(n+1)+')) ≈ '+f(idf)],['A 权重','0.90 × 0.50 × 0.80 × '+f(idf)+' ≈ '+f(w,2)]])+
      sorted.map(([s,v])=>meter(s+' 缺口',v,f(v,2),s==='A'?'var(--blue)':'var(--gray)')).join('')+answer('本轮先查 '+sorted[0][0]+'。这里只改共现次数，预测、中心性和查询相关性固定。');
  });
  choice(20,['只写两个词','有关系但无证据','记录不匹配','两项都通过'],i=>{
    const ok=i===3;
    return quote([ 'Monitor X was reviewed in an article about concrete walls.',claims[0],claims[0],claims[0]][i])+
      table([['直接关系',i===0?'缺少对距离影响的描述':'X · 两堵混凝土墙 · 可用距离'],['证据',['没有对应的关系','缺少记录','另一型号的记录，不能支持 X','T2　S = 0.82　R ≈ 0.929'][i]],['填补标记',ok?'1　计入 A':'0　待核查']])+answer(ok?'在对照图里新增实线，给 A 计一次 0.58。':'关系和证据两项要一起满足，缺一项就保留虚线。',ok?'good':'note');
  },3);
  const picker=mount(21);
  const controls=picker.querySelector('.switch');
  controls.innerHTML=letters.map((l,i)=>'<label><input type="checkbox" '+(i<2?'checked':'')+'> '+l+' 已填</label>').join('')+
    '<label>只看前几名 <select aria-label="Top K"><option>1</option><option>2</option><option>3</option></select></label>';
  function applyGains(){
    const flags=[...controls.querySelectorAll('input')].map(el=>el.checked),k=Number(controls.querySelector('select').value);
    const v=gain(flags);
    picker.querySelector('.geo-result').innerHTML=weights.map((w,i)=>meter(letters[i]+(i<k?' 入选':' '),w/.58,f(w,2),flags[i]?'var(--blue)':'#b5bfd5')).join('')+
      table([['基础增益',f(v,2)],['归一化覆盖',pct(v/(sum(weights)+eps))],['Top-'+k,f(gain(flags,k),2)]])+answer('前 '+k+' 名固定为 '+letters.slice(0,k).join('、')+'。蓝色表示已填，灰色表示尚未填补。');
  }
  controls.onchange=applyGains;applyGains();
  slide(22,'额外添加的零贡献句',0,12,0,n=>{
    const count=4+n,score=sum(credit)/count;
    return meter('原稿',I/.2,f(I),'var(--gray)')+meter('改后',score/.2,f(score))+answer('总贡献 '+f(sum(credit))+' ÷ '+count+' 句 ≈ '+f(score)+'。'+(n?'有用内容没变，每一句的平均贡献变小了。':'试着增加 4 句，观察平均值。'));
  });
  choice(23,['基准稿','仅让熵变高','仅让覆盖降到 0.40','只提高平均增益'],i=>{
    const terms=scores(i===2?.40:G,J,i===3?.35:I,i===1?.90:H);
    return table(terms.map((v,j)=>[['结构洞','宏观差异','平均增益','语义熵'][j],(v>=0?'+':'−')+f(Math.abs(v))]))+
      answer('联合评分约 '+f(sum(terms))+'。'+['基准值保留完整精度计算。','只改 H，检查扣分方向。','重点关系没补好，总分明显下降。','只把平均增益改成 0.35，查看单项影响。'][i]);
  });
  choice(24,['基准通过','需补重要关系','高分但冲突','整体跑题','总分太低'],i=>{
    const rec=[pass,{...pass,gain:.60,score:.38},{...pass,score:.59,similarity:.92,conflict:.81},{...pass,intent:.28},{...pass,score:.29}][i];
    const [result,note,kind]=decision(rec);
    return table([['整体意图',f(rec.intent,2)],['同句相似度 / 冲突度',f(rec.similarity,2)+' / '+f(rec.conflict,2)],['覆盖 / 总分',f(rec.gain)+' / '+f(rec.score)],['核心观点最低 R',f(rec.reliability,2)]])+
      answer('<strong>'+result+'</strong>　'+note,kind);
  });
  choice(25,['V1 距离','V2 卡顿','V3 背景','V4 颜色'],i=>{
    const item=report.claims[i];
    return quote(item.raw,item.id+' · '+item.alignment)+table([['最近旧句',item.nearest||'未查库'],['证据',item.evidence.join('、')||item.note],['可靠性',item.reliability===null?'未计算':f(item.reliability)],['单句贡献',f(item.credit)],['填补缺口',item.gap||'无']])+
      answer('编辑动作　'+item.action)+
      '<details><summary>展开本句记录</summary><pre class="geo-code">'+JSON.stringify(item,null,2)+'</pre></details>';
  });
  const download=document.getElementById('geo-export');
  download.onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=report.id+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
})();
