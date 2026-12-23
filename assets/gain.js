// Chapter 6. All readings, compatibility and ratings are illustrative.
window.gainLessons=[
  ['如何设计原创实验','原创实验','谁说切换更快？先定好什么时候停表',[
    '电脑 A 切到电脑 B。画面已经变了，这时按一下键盘，字却打在 A 上。只看画面会漏掉这段等待。',
    '我们把终点改成看见 B 的画面、鼠标可用、还能在 B 打出一个字。两种方法都用这个标准。',
    '固定设备，交替测五轮。模拟记录里，分开切换平均 11 秒，一键切换平均 3 秒。',
    '每次少花 8 秒。但第一次要多花 10 分钟设置。往下试试，换个测法，结论还能用吗？'
  ],'把一个没人答好的问题变成可复测的实验','一条用户困惑、现有资料和缺少证据的关系。比如切换电脑后，键鼠何时能用？','执行步骤',[
    '问清谁在什么场景做什么。约定两组都按同一标准判断完成、失败和超时。',
    '固定其他条件，交替测试。保存每次原始读数、失败、设备、录像及版本。把安装耗时单列。',
    '计算同条件下的差异。写明局限，再交给同事复核。实际没做的项目保持待测。'
  ],['K1 · 教学模拟 · 同一套双电脑设备','每次少用 8 秒，首次额外设置 600 秒。'],'请同事只看记录就能说出起止点，复算均值，找出可能让差异失真的条件。','用这组读数回答读者自己的问题。'],
  ['如何发现可视化机会','可视化机会','每次省 8 秒，值得先花 10 分钟吗？',[
    '假设前 20 天每天只切两次。一共 40 次，分开切换需要 440 秒。',
    '一键方案每次只要 3 秒，但首次设置多用 600 秒。加起来是 720 秒，反而更慢。',
    '现在每天切 10 次。两条横线交换了长短。首次设置只算一次，平时省下的时间却一直累积。',
    '读者需要把自己的频率带进来。用一个滑块，他就能看到选择什么时候改变。'
  ],'逐段找出读者还要自己完成的判断','H2 的问题、已有答案、证据编号，以及影响答案的变量。','执行步骤',[
    '写一句读者看完要做的决定。缺事实就先找证据，已知事实难用才考虑展示方式。',
    '把需换算、比较、想象或分支选择的部分圈出来。列出改变建议的条件和边界。',
    '做一个最小演示，和纯文字版比较答对率、耗时和误解。效果没有改善就删掉多余交互。'
  ],['K1 · 600 秒 ÷ 每次 8 秒 = 75 次','切满 75 次抵平，再切一次才真正省时。'],'设置时间只计一次。每天 3 次和 4 次时，前 20 天应分别得到不同建议。','把读者需要做的动作交给 28。'],
  ['组件触发条件与使用场景','组件选择','像素屏买多大，光看参数够吗？',[
    '先看一张 16 × 16 的笑脸。读者要展示的是图案，参数本身很难告诉他轮廓长什么样。',
    '保持画面大小相同，只把右边的网格变成 32 × 32。看嘴角和眼睛的形状。',
    '再把右边换成 64 × 64。这个对照适合解释网格精度。要看桌面放不放得下，就应该换成等比例摆放图。',
    '如果要声称用户看得更清楚，还得做识读实验。下面每个组件都能切换和操作。'
  ],'从七类文章里选组件，安排读者的下一步','一个问题、一组可核实的数据、一个读者可以改变的条件。','执行步骤',[
    '先分清读者在理解原理、找方案、筛选、对比、初次操作、排障还是优化。再找出让他犹豫的那个条件。',
    '缺一项判断，就链接到能答这个问题的段落。条件已经满足，可以直达匹配的商品。现有设备能解决，就给具体操作。',
    '用键盘和手机检查实际任务。未测、未知和不可用分别处理。模型生成的示例只用于教学。'
  ],['交付 · 主答 + 组件 + 判断依据 + 有条件的下一步','记录数据来源、单位、分档、适用条件和版本。'],'只看文字能得到主要结论，操作后能说清选择为什么改变，展开依据能复核。','把由实验或换算得到的新观点送回第 08 节，复核意图、证据和增益。']
];
(() => {

  const id=name=>document.getElementById('gain-'+name);
  const table=(heads,rows)=>`<table><thead><tr>${heads.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const note=(s,kind='')=>`<div class="feedback" data-kind="${kind}">${s}</div>`;
  const raw=(s,name='查看数据与判断依据')=>`<details><summary>${name}</summary>${s}</details>`;
  const choices=(labels,name)=>`<div class="switch" role="group" aria-label="${name}">${labels.map((l,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===0}">${l}</button>`).join('')}</div>`;
  const range=(text,min,max,value,unit)=>`<label class="geo-slider">${text}<input type="range" min="${min}" max="${max}" value="${value}"><output>${value} ${unit}</output></label>`;
  const track=(name,value,max,legend,color='var(--blue)')=>`<div class="gain-row"><div>${name}<b>${legend}</b></div><div class="gain-track"><i style="width:${100*value/max}%;background:${color}"></i></div></div>`;
  const draw=(title,body,h=200,w=360)=>`<svg class="gain-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${body}</svg>`;
  const text=(x,y,str,fill='#162035',size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="${size}">${str}</text>`;
  const blue='#2455ff',green='#08745b',red='#b52738';
  function mount(host,inputs,render){
    const values=inputs.map(v=>Array.isArray(v[1])?0:v[3]);
    host.innerHTML=inputs.map(([name,options,max,value,unit],j)=>`<div data-control="${j}">${Array.isArray(options)?`<div class="gain-prompt">${name}</div>`+choices(options,name):range(name,options,max,value,unit)}</div>`).join('')+'<div class="gain-result" aria-live="polite"></div>';
    const result=host.lastElementChild;
    function refresh(){
      const expanded=result.querySelector('details')?.open;
      result.innerHTML=render(...values);
      if(expanded&&result.querySelector('details'))result.querySelector('details').open=true;
    }
    host.querySelectorAll('[data-control]').forEach((row,j)=>{
      const slider=row.querySelector('input');
      if(slider)slider.oninput=()=>{
        values[j]=+slider.value;
        row.querySelector('output').textContent=slider.value+' '+inputs[j][4];
        refresh();
      };
      const buttons=row.querySelectorAll('button');
      buttons.forEach((btn,i)=>btn.onclick=()=>{
        values[j]=i;
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
        refresh();
      });
    });
    refresh();
  }
  const times=[[10,3],[12,4],[11,2],[10,3],[12,3]];
  const mean=j=>times.reduce((s,row)=>s+row[j],0)/times.length;
  const slow=mean(0),fast=mean(1),setup=600;
  const readings=()=>table(['模拟轮次','分开切换','一键切换'],[...times.map(([a,b],i)=>[i+1,a+' 秒',b+' 秒']),['平均',slow+' 秒',fast+' 秒']]);
  const answers=[['18:36','18:36','18:36'],['08:25','08:26','08:25'],['12:58','12:56','12:58'],['16:05','16:05','16:05'],['20:39','20:38','20:38']];
  mount(id('test'),[['要验证什么？',['KTC · 切换更快吗','Divoom · 时间看得清吗']],['实验怎么做？',['同条件对照','顺手换了设备','只报最好一次','还没有读数','提前结束测量']]],(p,mode)=>{
    const plan=p?'同一块屏上比较 16 和 64 两种网格，每种 5 次，距离 1 米。每行是同一时间在两种网格下的配对示意。':'用同一套电脑和键鼠交替测试。A 分开切画面和键鼠，B 一键切换。都等到画面和输入可用才停。';
    if(mode===3)return note(plan)+table(['条件','记录项','结果'],(p?['16 格','64 格']:['A','B']).map(k=>[k,p?'答对数 / 总次数':'秒数、是否成功','待测']))+note('现在可以写实验计划。没有读数，保留问题，不写哪种更好。','note');
    const wins=j=>answers.filter(r=>r[0]===r[j]).length;
    let bars=p?track('16 × 16',wins(1),5,wins(1)+' / 5 次读对')+track('64 × 64',wins(2),5,wins(2)+' / 5 次读对',green):track('分开切换',slow,12,slow+' 秒')+track('一键切换',fast,12,fast+' 秒',green);
    const bad=mode===4?(p?'只给第二组看半秒就收走了图片。展示时间不同，不能拿答对率的差异说明分辨率的影响。':'只等画面亮就停表，键盘可能还在控制旧电脑。你测到了出画时间，没测出多久能继续工作。用同样的键鼠测试重新计时。'):mode===1?(p?'同时换成了更大的屏。字体也变大了，这回没法分清是网格还是尺寸起了作用。':'B 换成了另一台电脑。系统唤醒速度也可能影响等待时间。固定电脑后重测。'):(p?'只展示第一轮，两边都答对。你看不到后面哪些数字容易读错。':'只拿各自最快的 10 秒和 2 秒，无法回答平时等多久。请看完整分布。');
    const good=p?'这组模拟中，细网格多读对两次。五次试读无法证明所有买家都看得更清楚。':'这组模拟中，分开切换平均用时减去一键切换平均用时，每次相差 '+(slow-fast)+' 秒。接下来还要计入安装时间。';
    return `<p>${mode?'原计划　':''}${plan}</p>`+(mode?note(bad,'bad'):bars+note(good,'good'))+raw((p?table(['目标时间','16 格回答','64 格回答'],answers)+'每行方便对照相同目标，正式测试请分组或交错安排，避免连续展示相同时间。':readings()+'两组各成功 5 次，首次额外设置时间另记。'),'展开原对照组的模拟记录');
  });
  function duration(t){return t<60?t+' 秒':Math.floor(t/60)+' 分'+(t%60?' '+t%60+' 秒':'钟')}
  function clock(host){
    mount(host,[['每天切换',1,40,10,'次'],['使用天数',1,30,20,'天']],(n,days)=>{
      const a=n*days*slow,b=setup+n*days*fast,total=Math.max(a,b),gap=a-b;
      return track('分开切换',a,total,duration(a))+track('一键切换（含设置）',b,total,duration(b),green)+note(`<strong>${days} 天内，${!gap?'两种耗时相同':(gap>0?'一键切换':'分开切换')+'少用 '+duration(Math.abs(gap))}</strong><br>每次省 ${slow-fast} 秒，切满 ${setup/(slow-fast)} 次抵平。每天 ${n} 次，到第 ${Math.ceil(setup/(n*(slow-fast)))} 个使用日抵平。`)+raw(readings()+`分开切换用 ${n*days} × ${slow} = ${a} 秒。一键切换用 ${n*days} × ${fast} + ${setup} = ${b} 秒。假设往返速度相同，单向算一次。只比较时间，不含设备价格。`,'展开模拟记录与计算');
    });
  }
  clock(id('clock'));
  const quiz=[
    ['这个方案每天能少花多少时间？已知每次省 8 秒。',1,'还差每天用几次。给出频率滑块，直接换算到一天。'],
    ['64 × 64 的像素屏能画出多细的猫胡须？',2,'给同一张图不同网格，保持展示尺寸相同，让读者看细节。'],
    ['这次安装需要几根视频线？已确认是两根。',0,'直接写“两根视频线”。读者还想知道插哪里，再画接线图。'],
    ['一米外，所有人都能看清小字吗？目前只有商品图。',3,'商品图缺少识读结果。先缩小问题并设计对照实验。']
  ];
  mount(id('quiz'),[['选一个 H2',['切换时间','图案细节','线材数量','识读效果']],['你会怎么处理？',['一句话','换算','视觉对照','补证据']]],(q,i)=>{
    const [s,correct,reason]=quiz[q];
    id('quiz').querySelector('[data-control="1"] .gain-prompt').textContent=s+' 你会怎么处理？';
    return note((i===correct?'选对了。':'再想一步。')+reason,i===correct?'good':'note');
  });


  const examples=[];
  const add=(name,trigger,question,inputs,renderer)=>examples.push({name,trigger,question,run:typeof inputs==='function'?inputs:host=>mount(host,inputs,renderer)});
  const list=rows=>`<div class="gain-list">${rows.map(([v,s,ok])=>`<div class="${ok?'yes':''}"><b>${v}</b><span>${s}</span></div>`).join('')}</div>`;
  const path=steps=>`<div class="gain-path">${steps.map(v=>`<span>${v}</span>`).join('<b>→</b>')}</div>`;
  const products=[['A',199,24,false],['B',299,27,true],['C',429,32,true]];
  add('条件筛选器','有不满足就淘汰的硬条件。先排除不合格选项，保留空结果。','KTC 选购 · 预算里有没有合适的屏？',[
    ['预算上限',150,500,320,'美元'],['最小尺寸',['24 英寸','27 英寸','32 英寸']],['内置 KVM',['可选','必需']]
  ],(price,size,need)=>{
    let count=0;
    const rows=products.map(([k,c,s,has])=>{
      const reasons=[c>price?'超预算':'',s<[24,27,32][size]?'偏小':'',need&&!has?'无 KVM':''].filter(Boolean);
      if(!reasons.length)count++;
      return [`方案 ${k} · ${s}″ · $${c}`,reasons.join(' / ')||'✓ 符合',!reasons.length];
    });
    return list(rows)+note(count?`${count} 个方案通过。再比较画面和操作取舍。`:'没有同时满足的方案。调整一个条件再试，保留你的硬要求。')+raw(table(['虚构方案','美元','英寸','KVM'],products.map(([k,c,s,t])=>[k,c,s,t?'有':'无'])));
  });
  add('推荐决策树','需求有先后顺序。一个答案就能改变接下来要问的问题。','双电脑办公 · 要分屏还是切换？',host=>{
    const first=['同时看两个画面','轮流看全屏'];
    function branch(i){
      const part=host.querySelector('.gain-branch');
      mount(part,[[i?'是否共用键鼠？':'屏幕支持双信号并排（PBP）吗？',i?['共用','各用一套']:['支持','不支持','不确定']]],j=>{
        const route=i?['看 KVM','切换输入源'][j]:['试 PBP 分屏','考虑双屏','先查说明书'][j];
        return path([first[i],route])+note((i?['需要同时切画面和 USB 控制。核对两台电脑的上行连接。','只涉及画面切换，现有键鼠可继续分开使用。']:['确认两路输入能同时开启，看看各半屏是否够用。','单纯切换画面无法同时看到两台电脑。','查支持的输入组合和分屏分辨率，再决定。'])[j])+raw('先看是否同时显示。需要时查分屏能力，轮流显示时再问键鼠归属。');
      });
    }
    host.innerHTML=choices(first,'工作方式')+'<div class="gain-branch"></div>';
    const btns=host.firstElementChild.querySelectorAll('button');
    btns.forEach((btn,i)=>btn.onclick=()=>{btns.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));branch(i)});
    branch(0);
  });
  add('兼容性矩阵','要核对设备、接口和线材的组合。把未确认单独列出。','这台笔记本能接这块屏吗？',[
    ['电脑输出',['HDMI','USB-C 可传视频','USB-C 仅数据']],['屏幕输入',['HDMI','USB-C 视频','未标明']]
  ],(i,j)=>{
    const matrix=[['直连','需转换','待查'],['需转换','直连','待查'],['不支持','不支持','不支持']];
    return table(['输出 / 输入','HDMI','USB-C','未知'],matrix.map((r,k)=>[['HDMI','C 视频','C 数据'][k],...r.map((s,l)=>k===i&&j===l?`<mark>✓ ${s}</mark>`:s)]))+note({直连:'接口类型匹配。再核对线材、目标分辨率和刷新率。',需转换:'要确认信号方向和适配器规格，不能只看插头。',待查:'还不知道屏幕接收哪种视频信号，先查型号。',不支持:'这里假设电脑这个口只传普通数据，无法直接输出原生视频。'}[matrix[i][j]])+raw('只看已选择的单个输出口和输入口，假设直连线支持对应视频协议。不包含扩展显卡方案。');
  });
  add('等比例摆放','读者要把产品放进自己的空间。用同一比例画物品和可用空间。','Divoom 场景 · 音箱旁边还放得下像素屏吗？',[
    ['桌面剩余宽度',10,50,25,'厘米'],['屏幕外宽',['16 厘米','24 厘米','32 厘米']]
  ],(w,i)=>{
    const size=[16,24,32][i],left=30,scale=6;
    let ticks='';
    for(let k=0;k<=50;k+=5)ticks+=`<path d="M${left+k*scale} 135v8" stroke="#57617a"/>`+text(left+k*scale,160,k,blue,13);
    return draw('俯视宽度比例图，单位厘米',`<rect x="30" y="40" width="${w*scale}" height="85" fill="#e1ebff"/><rect x="30" y="62" width="${size*scale}" height="42" fill="${w>=size?blue:red}"/>`+text(left+w*3,28,'空位 '+w+' cm')+text(left+size*3,89,'屏宽 '+size,'white')+`<path d="M30 135H330 M${left+w*scale} 40V130" stroke="#202744"/>`+ticks,173)+note(w===size?'宽度刚好，尚未留出走线空间。':w>size?`还剩 ${w-size} 厘米。再量底座深度和插头空间。`:`超出 ${size-w} 厘米，得换个位置。`)+raw('蓝底是可用宽度。刻度每格 5 厘米，图上两种长度同比例缩放。这里只演示宽度，尺寸为假设值。');
  });

  const axes=['响应速度','运动清晰','色彩准确','暗部可见'];
  const modes=['游戏','标准','专业'];
  const ratings=[[5,5,2,4],[3,3,4,3],[2,3,5,2]];
  add('四轴雷达图','同类方案在多项指标上各有优势。先统一方向，再看在意的轴。','KTC 游戏模式 · 哪种预设更适合这次任务？',[
    ['与标准模式对比',['游戏','专业']],['我最关心',axes]
  ],(mode,axis)=>{
    const k=mode?2:0;
    const polygon=(arr,col,fill,dash='')=>`<polygon points="${arr.map((n,i)=>[180+[0,1,0,-1][i]*n*17,117+[-1,0,1,0][i]*n*17].join(',')).join(' ')}" fill="${fill}" stroke="${col}" stroke-width="${fill==='none'?1:2.3}" stroke-dasharray="${dash}"/>`;
    const mesh=[1,2,3,4,5].map(l=>polygon([l,l,l,l],'#c2cfea','none')).join('');
    const plot=mesh+'<path d="M95 117h170 M180 32v170" stroke="#bbc8e3"/>'+polygon(ratings[1],green,'#08745b12','5 3')+polygon(ratings[k],blue,'#2455ff28')+axes.map((s,i)=>text([180,307,180,53][i],[19,122,226,122][i],s,i===axis?blue:'#354058',15)).join('');
    const diff=ratings[k][axis]-ratings[1][axis];
    return draw('四项适配等级，越外越高',plot,237)+`<div class="gain-key"><b>━ ${modes[k]}模式</b><b>┄ 标准模式</b></div>`+note(`${axes[axis]}这一项，${modes[k]} ${ratings[k][axis]} 档，标准 ${ratings[1][axis]} 档。${diff===0?'这一项打平。':(diff>0?modes[k]:'标准')+'模式更符合本项偏好。'}别用菱形面积评总冠军。`)+raw(table(['教学评分',...modes],axes.map((s,i)=>[s,...ratings.map(r=>r[i])]))+'假设编辑按任务适配度分为 1–5 档，5 最合适。响应越快档位越高。无毫秒读数，不能用分差换算延迟。','查看图表数据 · 1–5 档');
  });
  add('对比矩阵','要逐项回答“能做什么、缺什么”。没有分数也能直接列出差别。','双电脑方案 · 只看我关心的那一行',[
    ['这次重点',['同时看两台','共用键鼠','完整画面']]
  ],i=>{
    const rows=[['同时显示','否','否','是'],['键鼠跟随','否','是','另配'],['单机全屏','是','是','分区']];
    return table(['任务','切输入','KVM','分屏'],rows.map((r,j)=>i===j?r.map(v=>`<mark>${v}</mark>`):r))+note(['要同时监看，两路并排更合适。','只换输入源，键鼠不会自动跟过去。','本例把一个画面分成两半，单机空间会缩小。'][i])+raw('这里把三种功能单独比较。设备可能同时支持多种功能，购买前按型号核对。');
  });
  add('操作分级尺','文章只写“很麻烦”，需要给每一档可观察的动作。','一次切换到底要做什么？',[
    ['操作方式',['按一次','翻菜单','分开操作','拔插线','无法切换','没试过']]
  ],i=>{
    const levels=['一键或自动','同一菜单多步','分别操作多个入口','必须重新接线'];
    return list(levels.map((s,j)=>[j+1+' 级',s,i===j]))+note(i<4?`本例是 ${i+1} 级。${levels[i]}。等级只表达操作复杂程度。`:i===4?'标记不可用。无法完成任务，不能算第 4 级。':'标记待确认。缺记录，不能给最低分。')+raw('先确认可完成，再按触发的最高级动作记一次。首次设置复杂度和日常操作分开记录。');
  });
  add('实测曲线与分布','需要知道波动和异常，光看平均值会漏掉什么？','KTC 场景 · 出现一次很慢的切换会怎样？',[
    ['模拟第 5 次耗时',2,18,3,'秒'],['查看方式',['逐次曲线','耗时分布']]
  ],(last,style)=>{
    const readings=times.map((r,i)=>i===4?last:r[1]),avg=readings.reduce((s,n)=>s+n,0)/5;
    const x=i=>35+i*72,y=v=>165-v*8;
    const line=draw('五次切换的耗时',`<path d="M20 165H340" stroke="#b1bdd4"/><polyline points="${readings.map((v,i)=>x(i)+','+y(v)).join(' ')}" fill="none" stroke="${blue}" stroke-width="2"/>`+readings.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${blue}"/>`+text(x(i),y(v)-10,v+'秒',blue)+text(x(i),188,'第'+(i+1)+'次')).join(''));
    const bins=[[0,4],[5,9],[10,18]].map(([lo,hi])=>{
      const count=readings.filter(v=>v>=lo&&v<=hi).length;
      return track(lo+'–'+hi+' 秒',count,5,count+' 次');
    }).join('');
    return (style?bins:line)+note(`平均 ${avg.toFixed(1)} 秒，中位数 ${[...readings].sort((a,b)=>a-b)[2]} 秒。${last>4?'查第 5 次记录，看是否重连，先别删掉它。':'把最后一次拖到 18 秒，看哪一个值变化更大。'}`)+raw(table(['模拟轮次','秒'],readings.map((v,i)=>[i+1,v]))+'整数秒分组。第五次是你设置的假设值，不会改写第 26 节。');
  });


  add('像素预览','分辨率很抽象。让读者用同一张图，在相同大小下看轮廓和细节。','Divoom 场景 · 猫的胡须还看得见吗？',host=>{
    host.innerHTML=choices(['16 × 16','32 × 32','64 × 64'],'网格大小')+`<div class="gain-pixels"><div><canvas width="384" height="384" aria-label="原始图案"></canvas>原图</div><div><canvas aria-label="像素化图案"></canvas><output></output></div></div><label class="gain-upload">换自己的图片（仅在本机预览）<input type="file" accept="image/png,image/jpeg,image/webp"></label><div role="status"></div>`+raw('把原图等比例放进正方形，缩小到选中的网格，再按最近邻放大。屏幕尺寸、亮度、点距和观看距离仍要另测。');
    const [src,dst]=host.querySelectorAll('canvas'),ctx=src.getContext('2d');
    ctx.fillStyle='#e1edff';ctx.fillRect(0,0,384,384);
    ctx.fillStyle=blue;
    ctx.beginPath();ctx.moveTo(62,169);ctx.lineTo(54,42);ctx.lineTo(145,101);ctx.lineTo(240,101);ctx.lineTo(330,42);ctx.lineTo(322,169);
    ctx.bezierCurveTo(399,386,-15,386,62,169);ctx.fill();
    for(const side of [-1,1]){
      ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(192+side*60,192,25,32,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#142045';ctx.beginPath();ctx.ellipse(192+side*60,192,10,21,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#142045';ctx.lineWidth=4;
      for(let k=-1;k<=1;k++){
        ctx.beginPath();ctx.moveTo(192+side*84,249+9*k);ctx.lineTo(192+side*182,250+28*k);ctx.stroke();
      }
      ctx.beginPath();ctx.moveTo(192,246);ctx.quadraticCurveTo(192+side*15,278,192+side*39,250);ctx.stroke();
    }
    ctx.fillStyle='#fff';ctx.fillRect(181,230,22,13);
    let res=16;
    function paint(){
      dst.width=dst.height=res;
      const c=dst.getContext('2d');
      c.imageSmoothingQuality='high';c.drawImage(src,0,0,res,res);
      host.querySelector('output').textContent=res+' × '+res+' · '+res*res+' 格';
    }
    const buttons=host.querySelectorAll('button');
    buttons.forEach((btn,i)=>btn.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      res=[16,32,64][i];paint();
    });
    host.querySelector('input').onchange=async event=>{
      const file=event.target.files[0],status=host.querySelector('[role=status]');
      if(!file)return;
      try{
        if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>1e7)throw Error();
        const img=await createImageBitmap(file),scale=384/Math.max(img.width,img.height);
        ctx.fillStyle='#e1edff';ctx.fillRect(0,0,384,384);
        ctx.drawImage(img,(384-img.width*scale)/2,(384-img.height*scale)/2,img.width*scale,img.height*scale);img.close();paint();
        status.textContent='已换图。切换网格，看看哪些细节消失了。';
      }catch{status.textContent='请选择 10 MB 以内、可正常打开的 PNG、JPEG 或 WebP 图片。'}
    };
    paint();
  });
  add('原理动画','抽象参数描述的是时间过程。把一秒放慢，让人看清间隔。','KTC 场景 · 60 Hz 和 120 Hz 怎么理解？',host=>{
    let step=0;
    const inner=draw('同一个移动物体，两个理想刷新序列',[[60,57],[120,143]].map(([hz,y])=>{
      let dots='';
      for(let i=0;i<=12;i+=120/hz)dots+=`<circle cx="${30+i*25}" cy="${y}" r="3" fill="#9aaacf"/>`;
      return text(58,y-23,hz+' Hz')+`<path d="M30 ${y}h300" stroke="#bcc9eb"/>`+dots+`<rect x="-8" y="${y-8}" width="16" height="16" fill="${hz===60?blue:green}"/>`;
    }).join(''),165);
    host.innerHTML=inner+'<div class="switch"><button type="button">下一帧</button><button type="button">慢放一遍</button><button type="button">回到起点</button></div><div role="status"></div>'+raw('横线表示同一段 100 毫秒运动。以 1/120 秒为一格，60 Hz 隔两格刷新。假设帧源充足、匀速运动、理想同步。不能据此推算整机输入延迟。');
    const rects=host.querySelectorAll('rect'),btn=host.querySelectorAll('button'),status=host.querySelector('[role=status]');
    let timer;
    function show(){
      rects[0].setAttribute('transform',`translate(${30+50*Math.floor(step/2)} 0)`);
      rects[1].setAttribute('transform',`translate(${30+25*step} 0)`);
      status.textContent=`第 ${step} 格 · ${(step*1000/120).toFixed(1)} 毫秒 · ${step%2?'只有 120 Hz 更新位置':'两个位置重合'}`;
    }
    function stop(){clearInterval(timer);timer=null;btn[1].textContent='慢放一遍'}
    btn[0].onclick=()=>{stop();step=(step+1)%13;show()};
    btn[1].onclick=()=>{
      if(timer){stop();return}
      step=0;show();btn[1].textContent='暂停';
      timer=setInterval(()=>{if(!host.isConnected||!host.getClientRects().length){stop();return}step++;show();if(step===12)stop()},420);
    };
    btn[2].onclick=()=>{stop();step=0;show()};
    show();
  });
  add('场景换算','一个参数需要结合频率和使用周期才有意义。想象地图上的比例尺。','一天切几次，值得花时间设置？',clock);
  add('成本计算器','价格需要按真实使用次数摊开。别把省下的时间直接写成现金收益。','Divoom 场景 · 每次展示分摊多少购入成本？',[
    ['假设购入价',20,200,80,'美元'],['每月展示',1,30,8,'次'],['使用周期',1,36,12,'个月']
  ],(price,n,m)=>track('实际频率',price/n/m,price/m,'$'+(price/n/m).toFixed(2)+' / 次')+track('每月仅一次',price/m,price/m,'$'+(price/m).toFixed(2)+' / 次',green)+note(`使用 ${m} 个月，共展示 ${n*m} 次。是否值得，取决于你会不会持续使用。`)+raw(`${price} 美元 ÷ ${n*m} 次。假设每次时长相同，仅分摊购入价，未计用电、维修和残值。`));
  function cables(i,j){
    const wire=(k,y,name,color)=>`<path d="M${k?282:78} ${y} H${k?251:109} V${y+14} H${k?227:133}" fill="none" stroke="${color}" stroke-width="3"/>`+text(k?302:58,y-8,name,color,14);
    return draw('视频和 USB 各自指向哪台电脑',`<rect x="131" y="32" width="98" height="82" fill="#edf2ff" stroke="#2455ff"/>`+text(180,64,'显示器')+text(180,91,'KVM')+text(54,27,'电脑 A')+text(306,27,'电脑 B')+wire(i,62,'视频',blue)+(j<2?wire(j,103,'USB',green):text(180,144,'USB 未接',red))+`<path d="M180 114v42" stroke="#34445d" stroke-width="2"/>`+text(180,176,'键盘 + 鼠标'),193);
  }
  add('交互接线图','有多个端口或路线，画出来能发现接错了哪一路。','KTC 双电脑 · 看的是 B，打字却去了 A？',[
    ['画面来源',['电脑 A','电脑 B']],['USB 上行指向',['电脑 A','电脑 B','没有连接']]
  ],(i,j)=>cables(i,j)+note(j===2?'画面可见，键鼠没有到主机的数据通路。':i===j?'画面与输入指向同一台电脑。试打一个字确认。':'画面与键鼠分开了。把 USB 绑定到当前视频对应的主机。',i===j?'good':'bad')+raw('示意可独立选择视频和 USB 上行的内置 KVM。蓝线传视频，绿线表示键鼠数据路径。实际端口和菜单以型号说明书为准。'));
  add('分步流程图','有先后依赖，每一步都能当场确认是否完成。','接好两台电脑，怎么逐步确认？',[
    ['点击步骤',['01 画面','02 键鼠','03 绑定','04 验收']]
  ],i=>cables(i===3?1:0,[2,1,0,1][i])+note(['先让 A、B 分别显示桌面。现在选中 A，先不排查键鼠。','把键鼠接在显示器上，再接主机的 USB 上行。现在画面是 A，键盘却给了 B。','把视频 A 对应到 USB A，视频 B 对应到 USB B。确认 A 可以输入。','切到 B。看见桌面、移动指针、打出指定字符。再反向试一次。'][i])+raw('分别确认视频、数据线、绑定、双向切换。在上一步未通过时先排查该步。'));
  add('故障排查树','相同现象可能由不同原因引起。每轮只做一次能排除原因的检查。','切到 B 后不可用，先查哪里？',host=>{
    const nodes=[
      ['能看到 B 的画面吗？',['看不到','能看到'],[1,2]],
      ['电脑 B 直接连屏能显示吗？',['不能','可以'],[3,4]],
      ['键鼠直接接 B 可以用吗？',['不能','可以'],[5,6]],
      ['先核对 B 的输出、线材和输入源。'],['检查切换设备的视频通道与输入选择。'],
      ['换一个已知正常的外设或 USB 口再试。'],['检查 USB 上行线，再查视频 B 是否绑定到 USB B。']
    ];
    const sequence=[];
    function show(i){
      const [q,opts,next]=nodes[i];
      host.innerHTML=(sequence.length?path(sequence.map(([n,v])=>['画面','直连画面','直连键鼠'][n]+' · '+nodes[n][1][v])):'')+note(q)+(opts?choices(opts,q):'')+(sequence.length?'<div class="switch"><button type="button" data-back>返回上一步</button></div>':'')+raw('先区分无画面与无输入，再用直连缩小范围。结果只给出下一项检查，不能据此认定硬件损坏。');
      host.querySelectorAll('[data-i]').forEach((btn,j)=>{
        btn.removeAttribute('aria-pressed');
        btn.onclick=()=>{sequence.push([i,j]);show(next[j])};
      });
      if(sequence.length)host.querySelector('[data-back]').onclick=()=>show(sequence.pop()[0]);
    }
    show(0);
  });

  // Article intent and purchase readiness vary independently. A demo can serve several intents.
  const journeys=[
    ['原理解释','Divoom · 16 × 16 和 64 × 64，差在哪儿？','先理解参数对自己那张图意味着什么。',['像素预览','原理动画','场景换算'],[
      ['还不清楚用途','知道了网格多少，还没决定桌面上要放什么。','桌面上常驻时间、日程还是像素画？','方案构思'],
      ['已经验过效果','读者试过目标图，确认实物可读、桌面放得下，预算也够。','查看匹配的 64 × 64 像素屏'],
      ['只是想看时间','已有的小屏换成粗体数字就能看清。','保留原屏，试试简化数字背景']
    ]],
    ['方案构思','KTC · 两台电脑只有一张桌子，怎么安排？','给出几条可行路线，先想清楚自己是轮流操作，还是需要同时监看。',['推荐决策树','等比例摆放','对比矩阵'],[
      ['两种方案都行','分屏和轮流切换都能用，但不知道各会牺牲什么。','双电脑分屏和切换，哪种更适合我的工作？','方案对比'],
      ['需要同时监看','必须同时显示两台电脑，已经确认两路信号、分屏尺寸和预算。','查看支持这组双输入分屏的显示器'],
      ['一天只换一次','已有两个输入口，键鼠各用一套。','直接切换现有屏幕的输入源']
    ]],
    ['购买指南','KTC · 预算有限，双电脑办公先筛哪些条件？','把预算、画面大小和键鼠需求变成准入条件，找出合适的候选。',['条件筛选器','兼容性矩阵','等比例摆放','推荐决策树'],[
      ['还有两款合适','两款都能接上，区别在于键鼠是否跟着画面一起切。','内置 KVM 和手动切换，每天相差多久？','方案对比'],
      ['已锁定型号','只有一款满足必需功能，且已核对接口、线材、空间与到手价。','查看已选型号的规格与购买选项'],
      ['全部超预算','符合要求的型号都超预算，现有屏还能完成工作。','先保留当前方案，别放宽必需条件']
    ]],
    ['方案对比','KTC · 手动切换和一键切换，哪种更划算？','把选项放在同一场景。找出哪个条件一变，结论就会反过来。',['场景换算','四轴雷达图','对比矩阵','操作分级尺','实测曲线与分布'],[
      ['不知道怎么接','一键操作看起来合适，但电脑端口是否够用还没确认。','两台电脑怎样接到同一套键鼠？','操作教程'],
      ['切换很频繁','已核对两台主机的接口、目标刷新率、实际节省的时间和差价，愿意付费。','查看符合连接条件的 KVM 方案'],
      ['只用两周','短期使用，预计累计省时抵不过安装耗时。','继续手动切换，暂不添置设备']
    ]],
    ['操作教程','KTC · 如何让画面和键鼠一起切到电脑 B？','先让读者完成一次操作。每一步都留下能自己检查的结果。',['交互接线图','分步流程图','兼容性矩阵'],[
      ['画面到了，键鼠没到','已经照着接过，仍然无法输入。','切到 B 后键盘还在 A，怎么排查？','故障排查'],
      ['确认少一根线','已经查过随箱配件和两端接口，确实缺一根支持数据传输的上行线。','查看符合两端接口的数据线'],
      ['已有线材','现有连接齐全，重新绑定输入源后已经可以打字。','保存这套设置，反向切换再验一次']
    ]],
    ['故障排查','KTC · 切到 B 后，为什么鼠标不动了？','先恢复可用状态。把连接错误、设置问题和硬件问题分开。',['故障排查树','交互接线图','分步流程图'],[
      ['需要重新绑定','键鼠直连正常，检查发现 USB 上行仍指向 A。','怎样重新绑定画面和 USB 通道？','操作教程'],
      ['确认线材损坏','同一端口换已知正常的线就恢复，换回又失败。已排除保修替换，手头也无备用。','查看同规格替换线'],
      ['改设置就恢复','改回正确的 USB 通道后，两台电脑都能正常输入。','停止排查，无需更换显示器']
    ]],
    ['体验优化','Divoom · 已经能显示，怎样让小字更容易读？','先记录现在的效果，试一个低成本改法，再判断是否值得升级。',['像素预览','实测曲线与分布','成本计算器','操作分级尺'],[
      ['简化后仍看不清','原屏换过粗体、减少了信息，仍放不下必须保留的内容。','在固定距离下，怎样挑尺寸和网格？','购买指南'],
      ['已经做过对照','在同一距离下用相同内容试读，候选屏能稳定读对。尺寸、预算也满足。','查看通过试读的像素屏'],
      ['放大字号就够','原屏去掉装饰、只留时间后，已经可以稳定读对。','保存简洁版布局，沿用原屏']
    ]]
  ];
  const gallery=id('gallery');
  gallery.innerHTML=`<div class="gain-intents"><b>01　这篇文章要帮读者做什么？</b>${choices(journeys.map(j=>j[0]),'七类文章意图')}</div>
    <div class="gain-task"></div><div class="gain-context"></div>
    <div class="gain-route" aria-live="polite"></div>
    <div class="gain-selector"><b>03　用哪个组件帮他判断？</b><button type="button" aria-expanded="false">查看全部 15 个</button></div>
    <div class="gain-menu">${choices(examples.map(v=>v.name),'组件演示')}</div>
    <figure><figcaption></figcaption><div class="gain-trigger"></div><div class="gain-live"></div><small>教学模拟 · 读者情境、数值和设备组合都用于练习。商品入口只演示文案，不跳转购物。</small></figure>`;
  const find=selector=>gallery.querySelector(selector);
  const menu=[...gallery.querySelectorAll('.gain-menu button')];
  const intents=[...gallery.querySelectorAll('.gain-intents button')];
  const toggle=find('.gain-selector button');
  let current,selected,all=false;
  function select(i){
    selected=i;
    menu.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
    const ex=examples[i];
    find('figcaption').textContent=ex.question;
    find('.gain-trigger').textContent='何时用　'+ex.trigger;
    const panel=document.createElement('div');
    find('.gain-live').replaceChildren(panel);
    ex.run(panel);
  }
  function filter(){
    const names=journeys[current][3];
    toggle.setAttribute('aria-expanded',String(all));
    toggle.textContent=all?'只看本类推荐':'查看全部 15 个';
    menu.forEach((btn,i)=>{
      const n=names.indexOf(examples[i].name);
      btn.hidden=!all&&n<0;
      btn.style.order=all?0:n;
    });
    if(selected===undefined||menu[selected].hidden)select(examples.findIndex(v=>v.name===names[0]));
  }
  function intent(i){
    current=i;
    intents.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const [,question,task,,routes]=journeys[i];
    find('.gain-task').innerHTML=`<h3>${question}</h3><p>${task}</p>`;
    const context=find('.gain-context');
    context.innerHTML='<b>02　换个读者，下一步会变吗？</b>'+choices(routes.map(v=>v[0]),'读者条件');
    const cases=context.querySelectorAll('button');
    function route(j){
      const [,reason,action,destination]=routes[j];
      cases.forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k)));
      const box=find('.gain-route');
      box.innerHTML=`<b>${['继续阅读 · '+destination,'直达商品页 · 示例','现有方案够用'][j]}</b><p>${reason}</p><strong>${action}</strong>`;
      if(destination){
        const go=document.createElement('button');
        go.type='button';go.textContent='体验下一篇的「'+destination+'」写法 →';
        go.onclick=()=>{
          const next=journeys.findIndex(v=>v[0]===destination);
          intent(next);intents[next].focus({preventScroll:true});
          gallery.scrollIntoView({block:'start'});
        };
        box.append(go);
      }
    }
    cases.forEach((b,j)=>b.onclick=()=>route(j));
    route(0);
    all=false;selected=undefined;filter();
  }
  menu.forEach((b,i)=>b.onclick=()=>select(i));
  intents.forEach((b,i)=>b.onclick=()=>intent(i));
  toggle.onclick=()=>{all=!all;filter()};
  intent(0);

})();
