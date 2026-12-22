(() => {
  'use strict';
  // Teaching fixtures. No live model or third-party data requests.
  const $=id=>document.getElementById(id);
  const put=(id,text)=>{$(id).textContent=text};
  const html=(id,value)=>{$(id).innerHTML=value};
  const sum=a=>a.reduce((v,x)=>v+x,0);
  const fix=(x,n=2)=>x.toFixed(n);
  const pct=x=>+(100*x).toFixed(1)+'%';
  const meter=(name,x)=>'<div class="stripe"><span>'+name+'</span><i><em style="width:'+pct(x)+'"></em></i><b>'+pct(x)+'</b></div>';
  function choices(id,items,render,first=0){
    const root=$(id);
    items.forEach((label,i)=>{
      const b=document.createElement('button');
      b.textContent=label;b.type='button';
      b.onclick=()=>select(i);root.append(b);
    });
    function select(i){
      [...root.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
      render(i);
    }
    select(first);
    return select;
  }
  const table=(head,rows)=>'<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  const pair=(a,x,b,y)=>'<div class="tiles"><div><small>'+a+'</small><strong>'+x+'</strong></div><div><small>'+b+'</small><strong>'+y+'</strong></div></div>';
  if($('weights')){
    const base=[['Reddit 评论',1,2,1],['技术资料',2,3,1],['售后工单',1,1,1],['W1 原表',6,97,1]];
    choices('weights',['四份材料','撤下原表','原表已过期','收到相反复核单'],i=>{
      const rows=base.map(x=>x.slice());
      if(i===1||i===2)rows.pop();
      if(i===3)rows.push(['W1 复核单',6,1,97]);
      const total=sum(rows.map(r=>r[1]));
      const aggregate=j=>sum(rows.map(r=>r[1]*r[j]))/total/100;
      html('proofRows',table(['材料','权重','支持概率','冲突概率','支持贡献'],rows.map(([name,m,s,c])=>[name,pct(m/total),s+'%',c+'%',pct(m*s/total/100)])));
      html('proofSum',meter('整体支持度',aggregate(2))+meter('整体冲突度',aggregate(3)));
      put('proofText',[
        'W1 原表占 60%，单这一份就贡献了 58.2 个百分点。三份间接材料合起来只贡献 0.9 个百分点。',
        '撤下原表后，剩下三份材料重新分配权重。它们能解释用户的烦恼，没法还原 20 米和 12 米。',
        '假设旧表超出演示的有效期，检索阶段就被过滤了。再权威的旧材料也不能替代当前型号的测试。',
        '原表和复核单都写 W1，一份写 12 米，另一份写 16 米。支持度降下来，冲突度也到了三成以上，提醒你核对原始读数。'
      ][i]);
      put('weightMath','这次分量为 '+rows.map(r=>r[1]).join(' + ')+' = '+total+'。支持度 = ('+rows.map(r=>r[1]+' × '+r[2]+'%').join(' + ')+') ÷ '+total+' ≈ '+pct(aggregate(2))+'。冲突度同样算一遍。');
    });
    choices('changeSource',['本次原表','较早的记录','不同型号'],i=>{
      const time=[1,.5,1][i],match=[1,1,.1][i],m=6*time*match;
      put('factor','假设权威分固定为 6，时效系数为 '+time+'，相关系数为 '+match+'。分量 = 6 × '+time+' × '+match+' = '+(+m.toFixed(2))+'。其余三份合计 4。');
      html('share',meter('这份占比',m/(m+4)));
      put('sourceNote',['编号和型号都能对上，能追溯到本次测量。','还在有效期内，时间更久，分量打了折。','另一型号的结果可能很相关，但不能直接证明 X 型号的读数。这里单独演示权重变化，实际还要重新做 NLI。'][i]);
    });
  }
  if($('runs')){
    const names=['推荐','不推荐','证据不足'];
    const phrases=[
      ['适合三层住宅','可以列入三层住宅推荐','我会把它推荐给三层住户','建议三层住宅购买','三层家庭可以选它'],
      ['不推荐用于三层住宅','不适合这个场景','我会排除这一款','不建议三层住户选它','三层住宅不选它'],
      ['缺少跨楼层实测','暂时无法判断','还需看楼板和实测记录','仅凭空旷距离无法推荐','现有资料不够']
    ];
    let votes=[];
    function paint(){
      const counts=names.map((_,i)=>votes.filter(v=>v===i).length);
      const h=-sum(counts.filter(Boolean).map(c=>c/5*Math.log2(c/5)))/Math.log2(3);
      [...$('answers').children].forEach((b,i)=>{
        b.innerHTML='<span>0'+(i+1)+'</span><span>'+phrases[votes[i]][i]+'</span><b>'+names[votes[i]]+' ↻</b>';
      });
      html('clusters',names.map((x,i)=>meter(x,counts[i]/5)).join(''));
      put('entropy','归一化语义熵 H = '+fix(h,3));
      put('entropyMath','分组计数为 '+counts.join('、')+'。只取非零项，H = −('+counts.filter(Boolean).map(n=>'('+n+'/5) × log₂('+n+'/5)').join(' + ')+') ÷ log₂(3)。');
      put('recommend',h>0?'结论出现分歧。逐句查依据，确认住宅结构、设备型号和测试条件。先别写成无条件推荐。':[
        '五次都推荐，结论稳定。还得回头查证据，五次重复同一个猜测也能得到零。',
        '五次都不推荐，结论同样稳定。检查产品限制，别为了得到推荐结论反复换提示词。',
        '五次都回答资料不足，熵依然为零。下一步查楼层之间的实测，暂缓推荐。'
      ][votes[0]]);
    }
    for(let j=0;j<5;j++){
      const b=document.createElement('button');b.type='button';
      b.onclick=()=>{votes[j]=(votes[j]+1)%3;[...$('runs').children].forEach(x=>x.setAttribute('aria-pressed','false'));paint()};
      $('answers').append(b);
    }
    choices('runs',['结论不一','都推荐','都不推荐','都说资料不足'],i=>{votes=i?Array(5).fill(i-1):[0,1,0,2,1];paint()});
  }
  if($('reliability')){
    const sigmoid=x=>1/(1+Math.exp(-x));
    const keys=['support','conflict','coverage','uncertainty'];
    const cases=[[45,35,30,80],[92,3,90,10],[90,20,80,30]];
    let direct=false;
    function calculate(){
      const values=keys.map(k=>+$(k).value/100);
      keys.forEach((k,i)=>put(k+'V',fix(values[i])));
      const parts=values.map((v,i)=>v*[4,-3,2,-2][i]),raw=sum(parts);
      const z=direct?raw:.68*(raw-.86),r=sigmoid(z);
      put('sumLine',parts.map((n,i)=>(i?(n<0?' − ':' + '):'')+fix(Math.abs(n))).join('')+' = '+fix(raw));
      put('scale',direct?'直接把原始分送进 Sigmoid。':'场景演示用同一把尺，z = 0.68 × ('+fix(raw)+' − 0.86) ≈ '+fix(z,3)+'。');
      html('scoreBox',pair('送入 Sigmoid 的 z',fix(z,3),'可靠性 R',fix(r,3))+meter('可靠性',r));
      put('gainNote','若观点已满足计分条件，按新颖性 '+fix(+$('novel').value/100)+' 试算，单句有效增益约为 '+fix(r*+$('novel').value/100,3)+'。');
      put('novelV',fix(+$('novel').value/100));
    }
    choices('reliability',['三层别墅','普通两居室','原始分 4 的例子'],i=>{
      direct=i===2;
      keys.forEach((k,j)=>{$(k).value=cases[i][j]});
      $('novel').value=[90,60,80][i];calculate();
    });
    [...keys,'novel'].forEach(k=>$(k).oninput=()=>{
      if((k==='support'||k==='conflict')&&+$('support').value + +$('conflict').value>100){
        $(k==='support'?'conflict':'support').value=100-Number($(k).value);
      }
      calculate();
    });
    function compare(){
      const z=+$('dial').value;put('dialV',z);
      const s=sigmoid(z);
      html('sig',meter('这条观点',s));
      html('soft',meter('选项 A',s)+meter('选项 B',1-s));
      put('sigEq','Sigmoid('+z+') = '+fix(s,3)+'。Softmax(['+z+', 0]) 的第一项也是 '+fix(s,3)+'。');
    }
    $('dial').oninput=compare;compare();
  }
  if($('macro')){
    const jsd=(a,b)=>{
      const m=a.map((v,i)=>(v+b[i])/2);
      const kl=p=>sum(p.map((x,i)=>x>0?x*Math.log2(x/m[i]):0));
      return (kl(a)+kl(b))/2;
    };
    function strip(n,old=false){
      return '<div class="track'+(old?' old':'')+'"><i style="width:'+pct(n)+'"></i></div><span>'+pct(n)+'</span>';
    }
    function draw(id,labels,a,b,kind){
      html(id,table(['内容方向','SERP',kind],labels.map((name,i)=>[name,strip(a[i],true),strip(b[i])])));
    }
    const samples=[
      ['Momcozy · 常规稿 A','价格 功能参数 电池续航 信号覆盖 住宅场景',[30,35,20,10,5],[28,37,18,12,5],'调换了产品顺序，读者看到的重点仍是价格和参数。'],
      ['Momcozy · 场景稿 B','价格 功能参数 电池续航 信号覆盖 住宅场景',[30,35,20,10,5],[10,15,10,25,40],'把三层住宅、混凝土墙和安装盲区写进不同小节。先核对这些测试有没有做过。'],
      ['Ulanzi · 旅行三脚架','价格 重量 最大承重 旅行收纳 拍摄稳定性',[25,30,25,10,10],[5,10,15,25,45],'拍一组海边有风和无风的对照，记录镜头重量、脚架高度和画面抖动。再试几款背包，记录能否直接收进侧袋。'],
      ['KTC · Excel 显示器','分辨率 屏幕尺寸 刷新率 可视列数 办公效率',[35,30,20,10,5],[10,10,5,40,35],'固定列宽和缩放，比较能同时看到多少列。再用同一份财务表，记录对照两列需要横向滚动几次。']
    ];
    choices('macro',samples.map(s=>s[0]),i=>{
      const [,labels,x,y,why]=samples[i],a=x.map(n=>n/100),b=y.map(n=>n/100);
      draw('compare',labels.split(' '),a,b,i<2?'全文':'有效新增');
      put('brandNote',why);
      put('brandJSD',i<2?'这里看全文构成，尚未筛选，不能把这个对照当作 EC-JSD。':'假设新观点均已核验，演示 EC-JSD ≈ '+fix(jsd(a,b),3)+'。');
    });
    const pool=[['A · 隔墙测试',.1,.9],['B · 功率与覆盖',.4,.8],['C · 三层安装',.1,.7]];
    choices('screen',['三句都通过','B 缺少证据','只保留 B','全部未通过'],i=>{
      const use=[[0,1,2],[0,2],[1],[]][i];
      const valid=pool.filter((r,j)=>use.includes(j));
      const mass=sum(valid.map(r=>r[2])),x=sum(valid.map(r=>r[1]*r[2]));
      html('rows',table(['观点','参数 / 场景','可靠性','参数贡献','场景贡献'],pool.map(([name,p,r],j)=>[
        name,pct(p)+' / '+pct(1-p),fix(r,1),...(use.includes(j)?[fix(p*r),fix((1-p)*r)]:['排除','—'])
      ])));
      if(!mass){
        put('calc','没有合格的新观点，无法归一化。先补证据，暂不计算。');
        html('dist','');put('score','本次无可比较的分布');return;
      }
      put('calc','参数合计 '+fix(x)+'，场景合计 '+fix(mass-x)+'。分别除以总权重 '+fix(mass)+'，得到 '+pct(x/mass)+' 和 '+pct(1-x/mass)+'。');
      const b=[x/mass,1-x/mass];
      draw('dist',['产品参数','住宅场景'],[.8,.2],b,'有效新增');
      put('score','演示 EC-JSD ≈ '+fix(jsd([.8,.2],b),3)+'。'+(i===1?'分数反而升了，因为留下的两句更偏向场景。有效材料少了，不能凭分数就断定稿子更好。':'它衡量的是分布差异，不能读成新增知识的百分比。'));
    });
    function slide(){
      const x=+$('mix').value/100;
      put('mixV',pct(x));put('mixNote','参数 '+pct(x)+'，场景 '+pct(1-x)+'。JSD = '+fix(jsd([.8,.2],[x,1-x]),3));
    }
    $('mix').oninput=slide;slide();
  }
})();
