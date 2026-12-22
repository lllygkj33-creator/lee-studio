'use strict';
// One set of teaching data drives the entire walkthrough. These vectors are
// hand-labelled concept counts, not embeddings from a production model.
const showProduction=(()=>{
  const links=[
    'https://www.rtings.com/monitor/learn/curved-vs-flat',
    'https://www.lg.com/uk/lg-experience/lg-lab/curved-vs-flat-monitors/',
    'https://support.microsoft.com/en-us/office/freeze-panes-to-lock-rows-and-columns-dab2ffc9-020d-4026-8121-67dd25f2508f'
  ];
  const sources=[
    ['RTINGS','曲面与平面显示器对比','屏幕比例、侧面观看'],
    ['LG','不同屏幕形状的适用场景','直线精度、观看位置'],
    ['Microsoft','Excel 冻结窗格','固定列、横向滚动']
  ];
  const claims=[
    ['R1','相同高度下，21∶9 屏幕比 16∶9 屏幕更宽。',[9,1,0]],
    ['R2','从侧面看，某些曲面屏的画面可能看不全。',[1,9,0]],
    ['L1','LG 建议重视表格直线精度的用户考虑平面屏。',[0,6,4]],
    ['L2','LG 认为平面屏的观看角度更容易预判。',[1,9,0]],
    ['M1','在 Excel 选中 C 列并冻结窗格，可固定 A、B 列。',[0,0,10]],
    ['M2','冻结后向右滚动，固定的列仍然可见。',[2,0,8]]
  ];
  const candidates=[
    ['同样的屏幕高度，21∶9 比 16∶9 提供更多横向空间。',[8,2,0]],
    ['任何曲面屏从侧面都能看到完整画面。',[1,9,0]],
    ['在 Excel 选中 C 列再冻结窗格，就能保留前两列。',[0,0,10]]
  ];
  const axes=['横向空间','观看角度','表格操作'];
  const stages=[1,2,3,4,5,6,7,'draft',8,9,10,11,12,13,14,15,16,'review'];
  const titles=['目标查询 Query','SERP Top N 文档采集','正文清洗与段落提取','原子化观点句分解','语义向量化','排名衰减权重','共识语义场','找缺口、写初稿、拆新句','意图一致性过滤','候选文章语义对齐','识别冗余、冲突与新增观点','残差新颖性计算','多源证据检索与验证','证据权重与支持度、冲突度','语义熵','观点可靠性计算','宏观语义新颖性','查证、改稿与发布判断'];
  const defaults=()=>({n:2,clean:0,axis:0,decay:0.7,mode:'macro',candidate:0,frozen:0,write:0,checkQuery:0,audit:0,evidence:0,sourceSet:0,variants:0,confidence:0,excel:0,
    macro:0,micro:0,topic:0,temp:0.3,epsilon:0.01,paragraph:[0,0,0]});
  let state=defaults();
  const percent=x=>(100*x).toFixed(1)+'%';
  const source=i=>'<a href="'+links[i]+'" target="_blank" rel="noopener noreferrer">'+sources[i][0]+' ↗</a>';
  const field=(k,v)=>'<div class="field"><small>'+k+'</small><b>'+v+'</b></div>';
  const note=x=>'<p class="muted">'+x+'</p>';
  const table=(headers,rows)=>'<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  function choices(name,options){
    const active=name==='ratio'?state.paragraph[state.axis>>1]:state[name];
    return '<div class="switch">'+options.map(([v,label])=>'<button data-option="'+name+'" data-value="'+v+'" aria-pressed="'+(active===v)+'">'+label+'</button>').join('')+'</div>';
  }
  const countSwitch=()=>choices('n',[[2,'Top 2'],[3,'Top 3']]);
  function bars(names,values){
    return '<div class="meters">'+names.map((name,i)=>'<div class="meter"><span>'+name+'</span><i><em style="width:'+percent(values[i])+'"></em></i><strong>'+percent(values[i])+'</strong></div>').join('')+'</div>';
  }
  const cosine=(a,b)=>a.reduce((sum,v,k)=>sum+v*b[k],0)/(Math.hypot(...a)*Math.hypot(...b));
  const sum=a=>a.reduce((s,x)=>s+x,0);
  const normalize=a=>a.map(x=>x/sum(a));
  const centers=[[1,0,0],[0,1,0],[0,0,1]];
  const ratios=[[1,1],[2,1],[1,2]];
  function model(n=state.n){
    const docs=sources.slice(0,n);
    const pool=claims.slice(0,n*2);
    const raw=docs.map((_,i)=>Math.exp(-state.decay*i));
    const weights=normalize(raw);
    const sims=pool.map(([, ,v])=>centers.map(c=>cosine(v,c)));
    const exp=sims.map(row=>row.map(x=>Math.exp(x/state.temp)));
    const q=exp.map(normalize);
    const factors=docs.map((_,i)=>ratios[state.paragraph[i]]);
    const local=factors.map(normalize);
    const means=docs.map((_,i)=>axes.map((_,k)=>sum(local[i].map((b,j)=>b*q[2*i+j][k]))));
    const shares=means.map(row=>normalize(row.map(x=>x+state.epsilon)));
    const distribution=axes.map((_,k)=>sum(weights.map((w,i)=>w*shares[i][k])));
    const library=pool.map(([id,claim,vec],i)=>{
      const doc=i>>1,j=i%2;
      return {id,claim,vec,doc,j,weight:weights[doc]*local[doc][j]};
    });
    const matches=candidates.map(([,v])=>pool.map(([id,claim,vec])=>({id,claim,sim:cosine(v,vec)})).sort((a,b)=>b.sim-a.sim));
    return {docs,pool,raw,weights,sims,exp,q,factors,local,means,shares,distribution,library,matches};
  }
  // A worked reconstruction of S1. All intermediate and final figures share one model.
  const digits=x=>x.toFixed(x>0&&x<0.0001?6:4);
  const pc=x=>(x*100).toFixed(x>0&&x<0.0001?4:2)+'%';
  const vector=v=>'['+v.join(', ')+']';
  const options=(name,list)=>choices(name,list.map((label,i)=>[i,label]));
  const row=(a,b)=>'<div class="action-row"><b>'+a+'</b>'+b+'</div>';
  const equation=(rule,work)=>'<div class="equation"><div>'+rule+'</div><strong>'+work+'</strong></div>';
  const calcNote='<a href="https://patents.google.com/patent/CN121764975B/zh#description" target="_blank" rel="noopener noreferrer">YG · CN121764975B 实施例 1 / S1 ↗</a>';
  function consensus(data){
    const {docs,pool,raw,weights,sims,exp,q,factors,local,means,shares,distribution,library}=data;
    const macro=state.mode==='macro', page=state[state.mode], a=state.axis,k=state.topic;
    const {id,claim,vec,doc:d,j,weight}=library[a], name=docs[d][0], concept=axes[k];
    const T=state.temp, eps=state.epsilon, pair=factors[d], part=local[d][j];
    const rank=weights[d], start=2*d, ids=pool.slice(start,start+2).map(x=>x[0]);
    const steps=macro?['算相似度','句子分布','文档汇总','平滑处理','排名加权']:['汇集观点','来源权重','段落权重','生成句库'];
    const selection=options('axis',pool.map(x=>x[0]));
    const example=`<div class="trace-pick">`+row('追踪一句话',selection)+
      `<div><strong>${id}</strong>　${claim} <small>· ${source(d)} / 示例段落 ${j+1}</small></div></div>`;
    const topics=options('topic',axes);
    const paragraph=row(name+' 段落 1 ∶ 段落 2',options('ratio',['1 ∶ 1','2 ∶ 1','1 ∶ 2']));
    const rankRule=()=>row('排名衰减 λ · 同步第 6 步',choices('decay',Array.from(new Set([0,0.7,1.4,state.decay])).sort((x,y)=>x-y).map(x=>[x,x.toFixed(1)])))+
      equation('原始值 uᵢ = exp[−λ × (名次 − 1)]　 ·　页权重 wᵢ = uᵢ / Σu',
        `${name}　exp[−${state.decay} × ${d}] ÷ (${raw.map(digits).join(' + ')}) ≈ ${pc(rank)}`);
    const stage=(heading,info,html)=>`<div class="calc-body"><h3>${heading}</h3><p>${info}</p>${html}</div>`;
    const highlight=(i,v)=>i===k?'<strong>'+v+'</strong>':v;
    const strip=(value,width)=>`<span class="calc-strip" style="--amount:${pc(width)}">${value}</span>`;
    const perConcept=(head,fn)=>table(['概念',...head],axes.map((label,i)=>[label,...fn(i)].map((v,j)=>{
      if(j===head.length){
        const matrix=[sims[a],q[a],means[d],shares[d]][page];
        return strip(highlight(i,v),matrix[i]);
      }
      return highlight(i,v);
    })));
    const ledger=()=>'<div class="ledger">'+table(['编号','来源与观点 · 中文转述','句权重'],library.map((r,i)=>[
      `<button data-option="axis" data-value="${i}" aria-pressed="${a===i}">${r.id}</button>`,
      `<small>${source(r.doc)} · 段 ${r.j+1}</small><br>${r.claim}`,
      `<b>${pc(r.weight)}</b><i style="width:${pc(r.weight)}"></i>`]))+'</div>';
    let body;
    if(macro){
      const sim=sims[a], e=exp[a], len=Math.hypot(...vec);
      const col=means[d][k], smooth=shares[d][k], first=q[start][k], second=q[start+1][k];
      const contributions=weights.map((w,i)=>w*shares[i][k]);
      switch(page){
      case 0:
        body=stage('这句话最接近哪个主题？','把第 5 步的三维向量与三个概念方向逐一比较。选一个主题，蓝色行会展开对应的计算。',
          row('h('+id+') = '+vector(vec),topics)+
          perConcept(['概念向量 c','点积','余弦'],i=>[vector(centers[i]),vec[i],digits(sim[i])])+
          equation('sₖ = cos(h, cₖ) = (h · cₖ) / (‖h‖ × ‖cₖ‖)',
            `${concept}　${vec[k]} ÷ (√(${vec.join('² + ')}²) × 1) = ${vec[k]} ÷ ${digits(len)} ≈ ${digits(sim[k])}`)+
          note('概念向量选用三条单位坐标轴，所以点积正好取出对应的一格数值。三个余弦值的和可以超过 1，下一步再转成占比。'));
        break;
      case 1:
        body=stage('把三个相似度换成一组占比','先把每个余弦值除以温度 τ，再取指数。每一项除以三项之和，就是这句话分给相应主题的比例。',
          row('温度 τ',choices('temp',[[0.1,'0.1 集中'],[0.3,'0.3'],[1,'1.0 分散']]))+
          perConcept(['余弦 s','exp(s / τ)','Q(v)'],i=>[digits(sim[i]),digits(e[i]),pc(q[a][i])])+
          topics+equation('Qₖ(v) = exp(sₖ / τ) / Σⱼ exp(sⱼ / τ)',
            `${concept}　exp(${digits(sim[k])} ÷ ${T}) ÷ ${digits(sum(e))} ≈ ${pc(q[a][k])}`)+
          note('三个主题合计 100%。降低 τ 会让最接近的主题更突出。即使余弦为 0，exp(0) 也等于 1，所以仍可能分到很小的比例。'));
        break;
      case 2:
        body=stage('把两条观点合成一页','同一页先单独汇总。这里每段选一句，段落系数为 b。试试将第一段调成第二段的两倍，观察整页的变化。',
          paragraph+perConcept([ids[0]+' × '+pair[0],ids[1]+' × '+pair[1],'页内占比'],i=>[
            pc(q[start][i]*pair[0]),pc(q[start+1][i]*pair[1]),pc(means[d][i])])+
          topics+equation('Pᵢ,ₖ = Σᵥ bᵥ Qₖ(v) / Σᵥ bᵥ',
            `${name} · ${concept}　(${pair[0]} × ${pc(first)} + ${pair[1]} × ${pc(second)}) ÷ ${sum(pair)} ≈ ${pc(col)}`)+
          note('前两列是乘了系数的数值，可以超过 100%。除以系数之和后得到整页占比。这个比例也会同步到微观句库。'));
        break;
      case 3:
        body=stage('给每个主题留一点余量','为减少后续比较分布时零值带来的问题，这里给每个主题加同样的 ε，再除以新的总和。切换为 0 可以查看原值。',
          row('平滑量 ε · 示例选值',choices('epsilon',[[0,'0 关闭'],[0.01,'0.01'],[0.05,'0.05']]))+
          perConcept(['平滑前','加 ε','归一化后'],i=>[pc(means[d][i]),digits(means[d][i]+eps),pc(shares[d][i])])+
          topics+equation('本例的加性平滑　P̃ᵢ,ₖ = (Pᵢ,ₖ + ε) / (1 + 3ε)',
            `${name} · ${concept}　(${digits(col)} + ${eps}) ÷ ${(1+3*eps).toFixed(2)} ≈ ${pc(smooth)}`)+
          note('平滑只改变数值。即使「表格操作」有占比，也要回到句库查证有没有人写过冻结窗格。'));
        break;
      case 4:
        body=stage('合并所有页面，得到宏观分布','每页对一个主题的贡献，等于它在搜索样本中的权重乘以该主题在页内的占比。把各页贡献加起来即可。',
          rankRule()+row('按主题拆开查看',topics)+
          table(['来源','页权重','平滑后占比','贡献'],docs.map((doc,i)=>[source(i),pc(weights[i]),pc(shares[i][k]),strip(pc(contributions[i]),contributions[i])]))+
          equation('P共识(k) = Σᵢ wᵢ × P̃ᵢ,ₖ',concept+'　'+contributions.map(pc).join(' + ')+' ≈ '+pc(distribution[k]))+
          note('换一个主题重复相同运算。三个主题合起来是 100%，这描述了样本讨论的侧重点，不能直接判断哪条主张成立。'));
      }
    }else{
      const origin=docs.map((doc,i)=>[source(i),'段 1 → '+pool[i*2][0],'段 2 → '+pool[i*2+1][0]]);
      switch(page){
      case 0:
        body=stage('把每条观点和出处一起留下','沿用第 4 步的规范化观点。每页取两个示例段落，各保留一句。KTC 是待分析的文章，不放进参照库。',
          table(['来源','第一个观点','第二个观点'],origin)+
          equation('V = ⋃ᵢ Vᵢ　汇集各页的观点句',docs.map((_,i)=>'{'+pool[2*i][0]+', '+pool[2*i+1][0]+'}').join(' ∪ ')+' → '+pool.length+' 条')+
          note('点选 R2 和 L2。两句的手工向量完全相同，但 R2 讲侧面看不全，L2 讲角度容易预判。保留两条记录，后面才能核对原意。'));
        break;
      case 1:
        body=stage('先找到这句话来自哪一页',id+' 来自 '+name+'，示例排名第 '+(d+1)+'。先按第 6 步计算整页的权重，再看这一句在页内占多少。',
          rankRule()+bars(docs.map(doc=>doc[0]),weights)+
          note('把 λ 设成 0，所有页面获得相同的权重。切换 Top 3 后，原来的两个页面也会重新分配权重。'));
        break;
      case 2:
        body=stage('把页面权重分给两条观点','S1 将来源页和段落的重要性一起考虑。本例先把段落系数归一化，再与页权重相乘。试着让第二段更重要。',
          paragraph+equation('段落份额 g(v) = bᵥ / Σ同页 b　 ·　句权重 W(v) = w来源页 × g(v)',
            `${id}　${pc(rank)} × ${pair[j]} ÷ (${pair.join(' + ')}) ≈ ${pc(weight)}`)+
          table(['观点','段落系数','页内份额','句权重'],ids.map((x,i)=>[x,pair[i],pc(local[d][i]),strip(pc(library[start+i].weight),library[start+i].weight)]))+
          note(ids.join(' 与 ')+' 的权重相加仍是 '+pc(rank)+'。本例按页分配权重，给长文章多拆几句也不会提高整页总权重。'));
        break;
      case 3:
        body=stage('保留带出处和权重的句子','点表格中的编号，查看这条记录如何生成。写好初稿后，第 8 步查是否跑题，第 9 步才用新句和这里的旧句比。',
          equation('记录 = 句子 + 来源 + 段落 + 向量 + 权重',
            `${id} · ${name} / 段 ${j+1} · ${vector(vec)} · ${pc(rank)} × ${pc(part)} ≈ ${pc(weight)}`)+ledger()+
          note('全部句权重合计 '+pc(sum(library.map(r=>r.weight)))+'。权重说明这句话在样本中的分量，不能用来推断它为真的概率。'));
      }
    }
    const last=page===steps.length-1;
    const jump=(key,value,text)=>`<button type="button" data-advance="${key}" data-to="${value}">${text}</button>`;
    const advance=last?jump(macro?'micro':'macro',0,macro?'接着看微观句库 →':'回看宏观分布 →'):jump(state.mode,page+1,'继续 · '+steps[page+1]+' →');
    const nav=`<div class="calc-nav">${page?jump(state.mode,page-1,'← 上一小步'):'<small>逐步演算</small>'}${advance}</div>`;
    const other=model(state.n===2?3:2), op=distribution[2], op2=other.distribution[2];
    const lookup=library.find(r=>r.id==='M1');
    const result=`<div class="calc-out"><div class="action-row"><b>对照结果 · KTC 的跨列核对问题</b><small>Top ${state.n}　λ = ${state.decay}　τ = ${T}　ε = ${eps}</small></div>
      <div class="out-grid"><div><small>宏观 · 样本讨论什么？</small>${bars(axes,distribution)}</div>
      <div><small>微观 · 有人说过如何固定 A、B 列吗？</small>
      <b>${lookup?'M1 · 句权重 '+pc(lookup.weight):'本组 '+pool.length+' 句中未找到'}</b>
      <p>${lookup?lookup.claim:'L1 谈到表格直线精度，没有给出冻结操作。'}</p></div></div>
      <p>${lookup?'移除 Microsoft':'加入 Microsoft'} 后，「表格操作」占比从 <strong>${pc(op)}</strong> 变为 <strong>${pc(op2)}</strong>，${lookup?'句库随之少了 M1 和 M2。':'句库多了 M1 和 M2，才有明确的操作依据。'}</p></div>`;
    const stepper=options(state.mode,steps.map((s,i)=>'0'+(i+1)+' '+s));
    return ['共识语义场是怎么算出来的？',
      '沿用 KTC 的问题：曲面屏适合做表格吗？用同一批参考页，先看各主题占多少，再查具体说过哪句话。',
      '<div class="action-row">'+choices('mode',[['macro','宏观语义分布'],['micro','微观观点句库']])+countSwitch()+'</div>'+
      `<div class="calc-rail">${stepper}</div>`+example+body+nav+result+
      note(calcNote+'　按说明书文字复建算式，原网页部分公式缺失。三维向量、排名函数、温度、段落系数、平滑方法和句权重归一化均为教学设定。计算保留完整精度，展示值四舍五入。'),
      macro?'整组样本中，「表格操作」占 '+pc(op)+'。要判断冻结窗格是不是已有建议，还需查微观观点句库。':
        pool.length+' 条带出处和权重的观点。'+(lookup?'M1 给出了具体的冻结步骤。':'没有找到冻结前两列的操作。')+'接下来找缺口、列大纲，写出第一版新稿。'];
  }
  function explain(step){
    const data=model();
    const {docs,pool,weights,matches}=data;
    const withMS=state.n===3;
    const n=state.n;
    const branch=withMS?'已纳入微软说明':'未纳入微软说明';
    switch(step){
    case 1:return [
      '从一句搜索，到一篇文章',
      '假设你经常在 Excel 里来回滚动，对照 B 列的产品名和 AF 列的月销量。换一台曲面屏能解决这个问题吗？',
      field('01　示范 Query · 曲面屏适合做表格吗？','Are curved monitors good for spreadsheets?')+
      field('02　映射到文章主题 · KTC 原文标题','Is a Curved Monitor a Good Fit for Spreadsheet Work?')+
      '<div class="action-row"><b>03　把选购问题还原成一个动作</b>'+choices('frozen',[[0,'向右滚动'],[1,'冻结前两列']])+'</div>'+
      '<div class="sheet" aria-label="示意表格">'+(state.frozen?['A','B','AC','AD','AE','AF']:['AA','AB','AC','AD','AE','AF']).map((x,i)=>'<div class="'+(['B','AF'].includes(x)?'chosen':'')+'"><b>'+x+'</b><span>'+((state.frozen?['01','键盘']:['36','47']).concat(['51','66','59','82']))[i]+'</span></div>').join('')+'</div>'+
      note(state.frozen?'B 与 AF 同时可见。先试软件设置，再判断是否还需要更大的屏幕。':'滚到 AF 列时，B 列的产品名已经离开视野。点击「冻结前两列」试试。表内数据为示意。'),
      '帮读者区分三种情况：屏幕放不下所需的列、侧面看不全画面、滚动时丢了参照列。'
    ];
    case 2:return [
      '先决定拿哪些页面作比较',
      'SERP 是搜索结果页。用前 N 份文档建立比较基准。这里把 KTC 留作待分析文章，避免拿它自己证明自己。',
      '<div class="action-row"><b>采样范围</b>'+countSwitch()+'</div>'+
      table(['示例名次','参考文档','提取内容'],docs.map((d,i)=>['0'+(i+1),source(i)+'<br>'+d[1],d[2]]))+
      field('本轮样本 · '+branch,withMS?'加入软件操作说明后，基准也覆盖了冻结窗格。':'两篇显示器指南都聚焦硬件。试试 Top 3，把软件操作也纳入基准。')+
      note('以上是手选的教学样本，顺序不代表真实排名。实际采集要保留查询、搜索地区、语言、时间、名次和原始网址。'),
      n+' 份参考文档。这个选择会影响后面的权重、观点库和最终分类。'
    ];
    case 3:return [
      '网页上哪些文字该留下？',
      '以 RTINGS 为例。先把菜单、促销和页脚移走，再按小标题保留能回答问题的段落。下方内容是中文改写与模拟网页元素。',
      '<div class="action-row"><b>样本 01 · '+source(0)+'</b>'+choices('clean',[[0,'清洗前'],[1,'清洗后']])+'</div>'+
      '<div class="clean">'+(state.clean?'':'<del>首页　显示器　热门榜单　订阅资讯</del>')+
      '<p><b>段落 01　屏幕比例</b><br>在同样高度下，21∶9 的屏幕比 16∶9 更宽。许多超宽屏采用曲面设计。</p>'+
      (state.clean?'':'<del>查看今日优惠　前往商店</del>')+
      '<p><b>段落 02　侧面观看</b><br>某些曲面屏从侧面看时，观看者可能看不到整个画面。</p>'+
      (state.clean?'':'<del>相关文章　隐私条款　联系我们</del>')+'</div>'+
      note('保留“同样高度”“某些”和“从侧面看”。删掉这些条件，后面的观点会被错误扩大。'),
      '留下 2 段正文，并记录各自的网址和段落位置。下一步从中抽取能逐句核查的主张。'
    ];
    case 4:return [
      '把一段话拆成可以核对的观点',
      '每条只保留一个可以判断真假的主张。给它编号，后面发现冲突时，才能追溯到具体来源。',
      field('拆分示例 · RTINGS 段落 01','① 相同高度时，21∶9 更宽。　② 许多超宽屏采用曲面设计。')+
      note('① 可以回答横向空间问题，记为 R1。② 描述产品形态，本次只作背景。每份文档各选两条用于演算。')+
      table(['编号','观点句 · 中文转述','来源'],pool.map(([id,t],i)=>[id,t,source(Math.floor(i/2))])),
      pool.length+' 条可追溯的观点。保留“某些”“可能”等限定，后面再检查新稿是否改变了它们。'
    ];
    case 5:{
      const pos=Math.min(state.axis,pool.length-1);
      const [id,claim,vec]=pool[pos];
      return ['把句子放进同一个坐标系',
        '给每条观点分配 10 格，分别表示它与三个话题的关系。点击编号，看看两句话的关注点有多接近。',
        choices('axis',pool.map(([id],i)=>[i,id]))+
        field(id+'　示意向量 ['+vec.join(', ')+']',claim)+bars(axes,vec.map(x=>x/10))+
        '<div class="line-score"><span>与 R1「同高时超宽屏更宽」的余弦相似度</span><strong>'+cosine(vec,pool[0][2]).toFixed(3)+'</strong></div>'+
        note('这里手工标注三个维度来解释向量。余弦值按向量实际计算；真实句向量通常有更多维度。相似度高也可能只是谈论同一件事。'),
        pool.length+' 个手工向量。这里的百分比表示分配的格数。第 7 步会用余弦相似度和 Softmax 把它们转换成主题概率。'];
    }
    case 6:return [
      '排在前面的页面影响有多大？',
      '试着把衰减系数 λ 从 0 拖向右边。λ 为 0 时每页权重相同，越往右，第一份文档在整体分布中占的比重越大。',
      '<div class="action-row"><b>示例排名 · '+branch+'</b>'+countSwitch()+'</div>'+
      '<label class="action-row" for="decay">衰减系数 λ <input id="decay" type="range" min="0" max="2" value="'+state.decay+'" step="0.1"><strong id="decay-value">'+state.decay.toFixed(1)+'</strong></label>'+
      '<div id="rank-bars">'+bars(docs.map(d=>d[0]),weights)+'</div>'+
      field('教学公式 · 先算原始值，再除以总和','第 r 名的原始权重 = exp[−λ × (r − 1)]')+
      note('权重只影响样本如何汇总。高排名不保证陈述正确，也不会把相反的观点自动消掉。'),
      '第 1 页占 '+percent(weights[0])+'。下一步沿用当前权重，计算整个样本最常讨论什么。'
    ];
    case 7:return consensus(data);
    case 'draft':{
      const plan=[
       ['读者卡在哪里？','B 列的产品名滚出屏幕以后，读者没法对照 AF 列的销量。先区分两种需求，想同时看到更多列，还是只要保留产品名？'],
       ['旧库还缺什么？',withMS?'M1 已给出冻结步骤。单写“怎么冻结”已经重复。还可以设计同一张表冻结前后的对照任务，验证什么时候真需要换屏。':'两篇指南都解释显示器，却没告诉读者能否先用软件解决。先去核对微软的操作说明，再补一份不换屏也能做的测试。'],
       ['我们怎么写？','拟题 · 做表格总要横向滚动，先试冻结窗格，再决定要不要换屏。先解释屏幕宽度与视角，再演示固定产品列，最后说明仍需同时看几十列时该比较哪些参数。'],
       ['一段待审核的英文练习稿','At the same height, a 21:9 screen is wider than a 16:9 screen. Every curved monitor shows the entire image from the side. Freezing panes with cell C1 selected keeps columns A and B visible. The retailer offers two-day delivery.']
      ][state.write];
      return ['资料有了，下一步怎么写出新稿？','切换 Top 2 和 Top 3，看微软的操作说明是否已在旧库里。再从读者的问题走到第一版稿件。这里是写作示范，和专利的检测步骤分开。',countSwitch()+choices('write',[[0,'问需求'],[1,'找缺口'],[2,'列大纲'],[3,'读初稿']])+field(plan[0],plan[1])+
        note('练习稿由本站编写，故意放入一个绝对化说法和一条配送信息，供后面审核。')+
        note('<a href="#draft-workshop">换到 Momcozy，完整走一次从旧库到新稿的过程 →</a>'),
        '按前面的方法把新稿拆成 A 屏幕宽度、B 侧面观看、C 冻结窗格、D 配送四条观点，核对原意并向量化。单独存放，不写入旧库。'];
    }
    case 8:{
      const show=state.checkQuery,items=[...candidates.map(x=>x[0]),'商家提供两日送达。'];
      const scores=show?[.14,.08,.03,.94]:[.91,.76,.73,.08];
      return ['这句话和用户问的事有关系吗？','拿四条新句逐条和问题比。切换问题做个对照，下面的分数均为手工模拟。',choices('checkQuery',[[0,'做表格'],[1,'配送']])+field('目标 Query',show?'Does this retailer offer two-day delivery?':'Are curved monitors good for spreadsheets?')+
       table(['候选观点 · 中文转述','相关度','门槛 0.60'],items.map((s,i)=>['ABCD'[i]+' · '+s,scores[i].toFixed(2),scores[i]>=.6?'<strong>查库</strong>':'跳过']))+
       note('<a href="#intent-filter">第八节 · 为什么要先过滤离题句？</a>　<a href="#yg-intent-filter">YG 第八步</a>'),
       show?'换成配送问题，就只留下 D。下一步回到原来的表格查询。':'A、B、C 进入下一步。D 暂时跳过，不能把无关内容当作新增信息。'];
    }
    case 9:{
      const j=state.candidate,m=matches[j][0],sim=m.sim;
      return ['候选稿的这句话，最像哪条已有观点？',
        '沿用做表格的 Query。写稿时的 A、B、C 已通过意图检查，D 配送被跳过。现在才去查旧库。',
        '<div class="action-row">'+choices('candidate',[[0,'A　屏幕宽度'],[1,'B　侧面观看'],[2,'C　冻结窗格']])+countSwitch()+'</div>'+
        note('<a href="#candidate-alignment">第九节 · 用 Momcozy 新稿逐句查库 →</a>　<a href="#yg-alignment">YG 解读 · S2</a><br><a href="#intent-filter">回看第八节 · 先过滤离题句 →</a>')+
        field('候选句 '+ 'ABC'[j]+'　['+candidates[j][1].join(', ')+']',candidates[j][0])+
        field('最接近的参照 · '+m.id+'　余弦 '+sim.toFixed(3),m.claim)+
        bars(matches[j].slice(0,3).map(x=>x.id),matches[j].slice(0,3).map(x=>x.sim))+
        note(j===1?'注意“任何”和“某些”的差别。两个句子主题完全一致，但表达了相反的结论。':j===2&&!withMS?'即便是最接近的一句，也没有讲怎样冻结前两列。切换 Top 3 看结果。':'上方比例表示向量方向相似程度，不是事实正确的概率。'),
        ['A 与 R1 的前提、比较对象和结论一致。','B 遇到了反例，需要修正“任何曲面屏”这一绝对表述。',withMS?'C 与 M1 说的是同一项操作。':'C 在这两份参考材料中没有对应操作，需要外部验证。'][j]];
    }
    case 10:return [
      '哪些句子要删，哪些要改，哪些值得补？',
      '向量帮助找候选句，实际分类仍要看原意。切换 Top 2 和 Top 3，观察 C 句随参照范围变化。',
      '<div class="action-row"><b>'+branch+'</b>'+countSwitch()+'</div>'+
      note('<a href="#claim-screening">第十节 · 小明买车与 Momcozy 左右对照 →</a>　<a href="#yg-claim-screening">YG 第十步</a>')+
      table(['候选句','判断','编辑动作'],[
        ['A · 宽屏','冗余','与 R1 重复。保留必要前提，缩成一句。'],
        ['B · 侧视','冲突','R2 给出反例。删去“任何”，提醒读者从同事的位置试看。'],
        ['C · 冻结','<strong>'+(withMS?'冗余':'新增候选')+'</strong>',withMS?'M1 已覆盖此操作。可引用，不能称为原创发现。':'两篇指南没讲。用 '+source(2)+' 核对操作后再写。']])+
      '<div class="copy-area"><b>改写示例 · 先排除软件问题，再决定是否换屏</b><p>对照 B 列与 AF 列时，先选中 C 列，在「视图」中打开「冻结窗格」，固定 A、B 两列。如果这样就能完成核对，可以先不换屏。若还需要同时看清中间几十列，再比较分辨率、缩放和可用窗口宽度。</p></div>'+
      note('这是 Lee Studio 基于 '+source(2)+' 说明提出的补充写法。KTC 原文提出跨列对照的情境，未把这套操作写成实测。'),
      '回到初稿。保留必要背景，改掉绝对说法，核实冻结操作。新增只相对于当前样本，发布前仍需核验。'
    ];
    case 11:{
      const nearest=matches[2][0],score=nearest.sim;
      return ['冻结窗格这条建议，和旧库差多远？',
       '新稿的 C 句保持不变。切换 Top 2 和 Top 3，看看原来没收录微软说明时，差异分为什么更高。',
       countSwitch()+field('新稿 C',candidates[2][0])+field('最像的旧句 · '+nearest.id,nearest.claim)+
       equation('演示差值 = 1 − 最高余弦相似度','1 − '+score.toFixed(3)+' ≈ '+(1-score).toFixed(3))+
       note(withMS?'M1 已经覆盖这条操作。按冗余处理，增益记零。':'注意这个极简例子的局限。C 和 L1 在“表格操作”这一维上接近。若按第十节的教学门槛，它暂属新增候选，还要核查其他证据。')+
       note('<a href="#residual-novelty">第十一节 · 为什么 0.83 不能读成新增了 17% 的知识？</a>　<a href="#yg-residual-novelty">YG 第十一步</a>'),
       '这把尺只描述新旧句向量的差异。下一步核查方法、出处和适用条件。'];
    }
    case 12:{
      const evidence=[
        ['软件说明 · 选 C 列后冻结窗格，可固定左侧 A、B 两列。','支持','原文给出了同一个操作和结果。'],
        ['用户反馈 · 每次横向滚动后，我都找不到前面的编号。','中立','反馈说明这个问题值得解决，没说选 C 列之后会发生什么。'],
        ['模拟笔记 · 同样选中 C 列并冻结窗格，只能固定 A 列，B 列不会固定。','冲突','两边对 B 列的描述相反。回查说明和实际操作，别直接采用这份笔记。']
      ][state.evidence];
      return ['查到的话，能证明新稿吗？','保持 C 句不动，换一段资料，看它能不能推出这句话。这里用中文转述英文示例，判断为模拟。',
        field('新稿 C',candidates[2][0])+note(withMS?'当前 Top 3 已含 M1。第十节会先按冗余处理，这里仅练习核对。':'当前 Top 2 没有微软说明。可以去外部资料库补查。')+
        choices('evidence',[[0,'软件说明'],[1,'用户反馈'],[2,'模拟笔记']])+field('查到的片段',evidence[0])+field('NLI · '+evidence[1],evidence[2])+
        note('核对操作见 '+source(2)+'。反馈和笔记均为虚构。')+
        note('<a href="#evidence-check">第十二节 · 用 Momcozy 查四个资料库</a>　<a href="#yg-evidence-check">YG 第十二步</a>'),
        '保留每段证据的来源、原文，以及支持、中立、冲突三项概率。接下来再考虑每段证据的权重。'];
    }
    case 13:{
      const full=state.sourceSet===0;
      return ['用户反馈能证明 Excel 的操作吗？','模拟核查“选 C 列冻结后可保留前两列”。反馈只描述痛点，软件说明写了操作结果。',
        choices('sourceSet',[[0,'说明和反馈'],[1,'仅用户反馈']])+
        field('支持度',full?'说明占 80%，支持概率 95%。反馈占 20%，支持概率 5%。合计 0.8 × 95% + 0.2 × 5% = 77%。':'只剩反馈，权重变成 100%，支持度也只有 5%。')+
        field('冲突度','假设两段的冲突概率都是 1%，两种组合的加权冲突度都为 1%。')+note('<a href="#evidence-weights">第十三节 · 证据权重与支持度、冲突度</a>　<a href="#yg-evidence-weights">YG 第十三步</a>'),
        '保留支持度和冲突度。用户遇到问题，不代表某个操作一定解决它。'];
    }
    case 14:{
      return ['横向滚动多，一定得换显示器吗？','同样的使用场景，问五次。看看核心结论是否稳定。',
        choices('variants',[[0,'看法分散'],[1,'都说资料不足']])+
        field('模拟回答',state.variants?'五次都说还缺当前缩放和列宽，熵为零，但仍不能推荐换屏。':'两次说换，一次说不换，两次说先试冻结。分歧明显，需要补充任务条件。')+note('<a href="#semantic-entropy">第十四节 · 语义熵</a>　<a href="#yg-semantic-entropy">YG 第十四步</a>'),
        '把分歧及缺失的条件记下来。回答一致也需要查证。'];
    }
    case 15:{
      const z=state.confidence?2:-1;
      return ['有多少把握推荐这台屏幕？','假设证据和稳定性已经加权，下面只演示最后一步换算。',
        choices('confidence',[[0,'没有任务实测'],[1,'补入同表对照测试']])+
        field('模拟可靠性','z = '+z+'，Sigmoid(z) ≈ '+(1/(1+Math.exp(-z))).toFixed(3))+note('<a href="#reliability">第十五节 · 观点可靠性计算</a>　<a href="#yg-reliability">YG 第十五步</a>'),
        '原始分是教学设定。用校验过的门槛筛选可靠的新观点。'];
    }
    case 16:{
      const scene=state.excel;
      return ['新稿给 Excel 用户补了什么？','另取一个固定样本，只看规格和实际办公两类，旧库为 80% 和 20%。',
        choices('excel',[[0,'继续讲规格'],[1,'补实测场景']])+
        bars(['产品规格','办公实测'],scene?[.2,.8]:[.8,.2])+
        field('有效新增分布与旧库的差异',scene?'JSD ≈ 0.278。新增观点集中在相同缩放下的可视列数和横向滚动次数。':'JSD = 0。两边的比例一样，单条数据仍可能有新意。')+note('<a href="#macro-novelty">第十六节 · 宏观语义新颖性</a>　<a href="#yg-macro-novelty">YG 第十六步</a>'),
        '只比较核实过的新观点与旧库。进一步要问，这些观点是否补上了原来没讲清的关系。'];
    }
    case 'review':{
      const check=[
       ['S2 · 查证据','核对 A 的同高条件。B 把观看角度说得太绝对，退回改写。对照微软的冻结窗格说明，确认 C 的操作和适用范围。离题的 D 不参与增益计算。'],
       ['S3 · 补关系','能否把“横向滚动”与“是否必须换屏”联系起来？先核对旧库，再用同一份表格比较冻结前后的任务结果。没做测试，就把它写成操作建议，不声称已经验证节省了多少时间。'],
       ['S4 · 发布前','示范判断为退回修改。去掉 B 的绝对承诺，补上 C 的依据。把修改稿重新拆句、查库、验证，确认关键问题解决之后再决定是否发布。']
      ][state.audit];
      return ['怎样把审核结果用回稿子？','按顺序点过三项检查。这里只预览业务动作，不模拟真实的发布评分。',choices('audit',[[0,'证据'],[1,'关系'],[2,'发布判断']])+field(check[0],check[1])+note('<a href="#yg">打开 YG 门控解读，查看发布判断演示 →</a>'),
       '把需要补证或改写的句子交回给写手。改完继续审核，不能把一个新选题直接当成已验证的增益。'];
    }
    }
  }
  return function showProduction(main,anchor){
    const step=stages.find(x=>String(x)===anchor)||1;
    const pos=stages.indexOf(step);
    const stageLabel=x=>typeof x==='number'?String(x).padStart(2,'0'):x==='draft'?'写稿':'审核';
    main.replaceChildren(document.querySelector('#process-template').content.cloneNode(true));
    const root=main.querySelector('.flow');
    const find=selector=>root.querySelector(selector);
    const picker=find('.step-picker select');
    titles.forEach((title,i)=>picker.add(new Option(stageLabel(stages[i])+'  '+title,stages[i])));
    picker.value=step;
    find('[data-step="'+step+'"]').setAttribute('aria-current','step');
    find('#flow-no').textContent='进度 '+(pos+1)+' / '+stages.length;
    find('.flow-track').innerHTML=titles.map((_,i)=>'<i class="'+(i<=pos?'done':'')+'"></i>').join('');
    find('[data-prev]').disabled=step===1;
    find('[data-next]').textContent=pos===stages.length-1?'回到起点 ↑':'下一步 →';
    function paint(){
      const [title,intro,html,conclusion]=explain(step);
      find('#flow-title').textContent=title;
      find('#flow-desc').textContent=intro;
      find('.flow-demo').innerHTML=html;
      find('.flow-result span').textContent=conclusion;
      root.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',step===7&&el.dataset.mode===state.mode));
    }
    function go(value){
      const to=stages.find(s=>String(s)===String(value))||1;
      if(to===step){paint();return;}
      location.hash='process/'+to;
    }
    function traceFocus(){
      const target=find('.calc-rail [aria-pressed=true]');
      target.focus({preventScroll:true});
      const toolbar=find('.flow-demo');
      if(toolbar.getBoundingClientRect().top<document.querySelector('header').offsetHeight)
        toolbar.scrollIntoView({block:'start'});
    }
    picker.onchange=()=>go(picker.value);
    root.onclick=event=>{
      const button=event.target.closest('button');
      if(!button)return;
      const d=button.dataset;
      if(d.step)go(d.step);
      if(d.mode){state.mode=d.mode;go(7);if(step===7)traceFocus();}
      if(d.advance){
        state.mode=d.advance;
        state[d.advance]=Number(d.to);
        paint();
        traceFocus();
      }
      if('prev' in d&&pos>0)go(stages[pos-1]);
      if('next' in d)go(stages[(pos+1)%stages.length]);
      if('reset' in d){state=defaults();go(1);}
      if(d.option){
        const inLedger=button.closest('.ledger');
        if(d.option==='ratio')state.paragraph[state.axis>>1]=Number(d.value);
        else state[d.option]=d.option==='mode'?d.value:Number(d.value);
        if(state.axis>=state.n*2)state.axis=0;
        paint();
        find((inLedger?'.ledger ':'')+'[data-option="'+d.option+'"][data-value="'+d.value+'"]').focus({preventScroll:true});
      }
    };
    root.oninput=event=>{
      if(event.target.id!=='decay')return;
      state.decay=Number(event.target.value);
      const {docs,weights}=model();
      find('#decay-value').textContent=state.decay.toFixed(1);
      find('#rank-bars').innerHTML=bars(docs.map(d=>d[0]),weights);
      find('.flow-result span').textContent=explain(6)[3];
    };
    paint();
    if(anchor){
      const focused=picker.getClientRects().length?picker:find('[aria-current="step"]');
      focused.focus({preventScroll:true});
    }
  };
})();
