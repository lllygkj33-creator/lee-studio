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
  const titles=['目标查询 Query','SERP Top N 文档采集','正文清洗与段落提取','原子化观点句分解','语义向量化','排名衰减权重','共识语义场','候选文章语义对齐','识别冗余、冲突与新增观点'];
  const defaults=()=>({n:2,clean:0,axis:0,decay:0.7,mode:'macro',candidate:0,frozen:0});
  let state=defaults();
  const percent=x=>(100*x).toFixed(1)+'%';
  const source=i=>'<a href="'+links[i]+'" target="_blank" rel="noopener noreferrer">'+sources[i][0]+' ↗</a>';
  const field=(k,v)=>'<div class="field"><small>'+k+'</small><b>'+v+'</b></div>';
  const note=x=>'<p class="muted">'+x+'</p>';
  const table=(headers,rows)=>'<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  function choices(name,options){
    return '<div class="switch">'+options.map(([v,label])=>'<button data-option="'+name+'" data-value="'+v+'" aria-pressed="'+(state[name]===v)+'">'+label+'</button>').join('')+'</div>';
  }
  const countSwitch=()=>choices('n',[[2,'Top 2'],[3,'Top 3']]);
  function bars(names,values){
    return '<div class="meters">'+names.map((name,i)=>'<div class="meter"><span>'+name+'</span><i><em style="width:'+percent(values[i])+'"></em></i><strong>'+percent(values[i])+'</strong></div>').join('')+'</div>';
  }
  const cosine=(a,b)=>a.reduce((sum,v,k)=>sum+v*b[k],0)/(Math.hypot(...a)*Math.hypot(...b));
  function model(){
    const docs=sources.slice(0,state.n);
    const pool=claims.slice(0,state.n*2);
    const raw=docs.map((_,i)=>Math.exp(-state.decay*i));
    const weights=raw.map(x=>x/raw.reduce((a,b)=>a+b,0));
    const shares=docs.map((_,i)=>axes.map((_,j)=>(pool[2*i][2][j]+pool[2*i+1][2][j])/20));
    const distribution=axes.map((_,j)=>weights.reduce((sum,w,i)=>sum+w*shares[i][j],0));
    const matches=candidates.map(([,v])=>pool.map(([id,claim,vec])=>({id,claim,sim:cosine(v,vec)})).sort((a,b)=>b.sim-a.sim));
    return {docs,pool,weights,shares,distribution,matches};
  }
  function explain(step){
    const {docs,pool,weights,shares,distribution,matches}=model();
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
        pool.length+' 个向量。每份文档的两条向量取平均，再除以 10，得到这份文档的主题占比。'];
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
    case 7:{
      const macro=state.mode==='macro';
      return ['共识语义场有两种看法',
        macro?'看整体：先算出每页的主题占比，再按第 6 步的权重汇总。比如 RTINGS 的横向空间占比为 (9 + 1) ÷ 20 = 50%。':'看细节：逐条保留来源、观点和权重。每份文档选了两条观点，这里让两条平分文档权重。',
        '<div class="action-row">'+choices('mode',[['macro','宏观语义分布'],['micro','微观观点句库']])+countSwitch()+'</div>'+
        (macro?bars(axes,distribution)+table(['来源','页权重','空间','视角','操作'],docs.map((d,i)=>[d[0],percent(weights[i]),...shares[i].map(x=>Math.round(100*x)+'%')]))+
        note('以“表格操作”为例：'+shares.map((v,i)=>percent(weights[i])+' × '+Math.round(v[2]*100)+'%').join(' + ')+' ≈ '+percent(distribution[2])+'。显示结果已四舍五入。'):
        table(['来源','观点句','句权重'],pool.map(([id,t],i)=>[id+' · '+source(i>>1),t,percent(weights[i>>1]/2)])))+
        note('当前 λ = '+state.decay.toFixed(1)+'。可返回第 6 步调节。分布只描述选定样本，不能证明观点正确。'),
        macro?'三个主题的加权占比。切换「微观观点句库」，可查看具体是哪句话支撑了这些比例。':pool.length+' 条带来源的基准观点。下一步逐句对齐新稿，区分已经说过的内容和真正缺失的内容。'];
    }
    case 8:{
      const j=state.candidate,m=matches[j][0],sim=m.sim;
      return ['候选稿的这句话，最像哪条已有观点？',
        '下面三句是为了对比而写的候选稿，包含故意设置的错误句，均非 KTC 原文。先用向量找相近句，再人工核对适用范围、否定词与证据。',
        '<div class="action-row">'+choices('candidate',[[0,'A　屏幕宽度'],[1,'B　侧面观看'],[2,'C　冻结窗格']])+countSwitch()+'</div>'+
        field('候选句 '+ 'ABC'[j]+'　['+candidates[j][1].join(', ')+']',candidates[j][0])+
        field('最接近的参照 · '+m.id+'　余弦 '+sim.toFixed(3),m.claim)+
        bars(matches[j].slice(0,3).map(x=>x.id),matches[j].slice(0,3).map(x=>x.sim))+
        note(j===1?'注意“任何”和“某些”的差别。两个句子主题完全一致，但表达了相反的结论。':j===2&&!withMS?'即便是最接近的一句，也没有讲怎样冻结前两列。切换 Top 3 看结果。':'上方比例表示向量方向相似程度，不是事实正确的概率。'),
        ['A 与 R1 的前提、比较对象和结论一致。','B 遇到了反例，需要修正“任何曲面屏”这一绝对表述。',withMS?'C 与 M1 说的是同一项操作。':'C 在这两份参考材料中没有对应操作，需要外部验证。'][j]];
    }
    case 9:return [
      '哪些句子要删，哪些要改，哪些值得补？',
      '向量帮助找候选句，实际分类仍要看原意。切换 Top 2 和 Top 3，观察 C 句随参照范围变化。',
      '<div class="action-row"><b>'+branch+'</b>'+countSwitch()+'</div>'+
      table(['候选句','判断','编辑动作'],[
        ['A · 宽屏','冗余','与 R1 重复。保留必要前提，缩成一句。'],
        ['B · 侧视','冲突','R2 给出反例。删去“任何”，提醒读者从同事的位置试看。'],
        ['C · 冻结','<strong>'+(withMS?'冗余':'新增候选')+'</strong>',withMS?'M1 已覆盖此操作。可引用，不能称为原创发现。':'两篇指南没讲。用 '+source(2)+' 核对操作后再写。']])+
      '<div class="copy-area"><b>改写示例 · 先排除软件问题，再决定是否换屏</b><p>对照 B 列与 AF 列时，先选中 C 列，在「视图」中打开「冻结窗格」，固定 A、B 两列。如果这样就能完成核对，可以先不换屏。若还需要同时看清中间几十列，再比较分辨率、缩放和可用窗口宽度。</p></div>'+
      note('这是 Lee Studio 基于 '+source(2)+' 说明提出的补充写法。KTC 原文提出跨列对照的情境，未把这套操作写成实测。'),
      '形成选题「用 Excel 总要横向滚动？换曲面屏前先做一次冻结窗格测试」。新增只相对于当前样本，发布前仍需核验。'
    ];
    }
  }
  return function showProduction(main,anchor){
    const step=/^[1-9]$/.test(anchor)?Number(anchor):1;
    main.replaceChildren(document.querySelector('#process-template').content.cloneNode(true));
    const root=main.querySelector('.flow');
    const find=selector=>root.querySelector(selector);
    const picker=find('.step-picker select');
    titles.forEach((title,i)=>picker.add(new Option(String(i+1).padStart(2,'0')+'  '+title,i+1)));
    picker.value=step;
    find('[data-step="'+step+'"]').setAttribute('aria-current','step');
    find('#flow-no').textContent='STEP 0'+step+' / 09';
    find('.flow-track').innerHTML=titles.map((_,i)=>'<i class="'+(i<step?'done':'')+'"></i>').join('');
    find('[data-prev]').disabled=step===1;
    find('[data-next]').textContent=step===9?'回到起点 ↑':'下一步 →';
    function paint(){
      const [title,intro,html,conclusion]=explain(step);
      find('#flow-title').textContent=title;
      find('#flow-desc').textContent=intro;
      find('.flow-demo').innerHTML=html;
      find('.flow-result span').textContent=conclusion;
      root.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',step===7&&el.dataset.mode===state.mode));
    }
    function go(to){
      if(to===step){paint();return;}
      location.hash='process/'+to;
    }
    picker.onchange=()=>go(Number(picker.value));
    root.onclick=event=>{
      const button=event.target.closest('button');
      if(!button)return;
      const d=button.dataset;
      if(d.step)go(Number(d.step));
      if(d.mode){state.mode=d.mode;go(7);}
      if('prev' in d&&step>1)go(step-1);
      if('next' in d)go(step===9?1:step+1);
      if('reset' in d){state=defaults();go(1);}
      if(d.option){
        state[d.option]=d.option==='mode'?d.value:Number(d.value);
        if(state.axis>=state.n*2)state.axis=0;
        paint();
        find('[data-option="'+d.option+'"][data-value="'+d.value+'"]').focus({preventScroll:true});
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
