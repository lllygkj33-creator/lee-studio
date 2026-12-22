(()=>{
  'use strict';
  const app=document.getElementById('ls-film');
  const $=suffix=>app.querySelector('#ls-'+suffix);
  const put=(id,v)=>$(id).textContent=v;
  const source='In T1, the battery powered the camera for 12 hours with night vision off and 9 hours with it on.';
  const claimA='In T1, the battery powered the camera for 12 hours with night vision off.';
  const claimB='In T1, the battery powered the camera for 9 hours with night vision on.';
  const clips=[
    ['从英文原文|提取独立观点','观点提取','一句话里，到底有几个可以核实的结果？',[
      '假设我们找到一篇相机续航测试。给它编个号 A，把这段原文标成 P03，以后随时能找回来。',
      '看这两个数。关掉夜视能用 12 小时，打开夜视能用 9 小时。它们可以分别核对。',
      '把两个结果分开。第二个结果里的 it 指夜视，所以要把夜视和相机、电池、测试编号一起补回来。',
      '得到两条候选观点 A1、A2。每条都能单独读懂，也都能回到 A 的第 3 段。下一段跟着 A2 走。'
    ],'把英文段落交给 GPT', '文章 A · P03　'+source,'GPT 提示词','Split the passage into independently verifiable English claims. Resolve pronouns using the passage only. Retain the test ID, device, conditions, numbers, units and source ID. Do not infer causes.',
    ['A1 · A/P03　'+claimA,'A2 · A/P03　'+claimB],'单独读 A2，能说清哪次测试、谁给谁供电、夜视开还是关、持续多久。不要擅自补上“所有型号都如此”。'],
    ['用依存句法|检查句子结构','依存句法','只拿出 A2，别人还知道谁给谁供电吗？',[
      '先找这句英文里的动作。powered 在这里是“供电”，是整句话的中心词。',
      '谁在供电？找到了 battery。箭头把这个主语连到动作上。',
      '给谁供电？补上 camera。9 小时和开启夜视是这次测试的时长与条件。',
      '现在句子讲完整了。就算把 9 写成 12，句子照样通顺，所以还要查原文。'
    ],'读取英文词与词之间的关系','A2　'+claimB,'英文解析器','对英文候选句做依存分析。示例里查找中心动词、主语和宾语。没有明确宾语的句型需要另行判断，缺项先标记复核。',
    ['powered   →   root   ·   中心动词','battery   →   nsubj   ·   主语','camera    →   obj    ·   宾语'],'仅截取 powered the camera 会丢失主语。完整 A2 通过结构初筛。这个结果不代表 9 小时已经核实。'],
    ['用 NLI 核对|候选句与原文','NLI 原意核对','12 和 9 都在原文里，为什么还会写错？',[
      '原文里有两组配对。关夜视对应 12 小时，开夜视对应 9 小时。现在只核对打开夜视的 A2。',
      '假设提取时抄成了“开启夜视能用 12 小时”。数字没编，搭配却错了。',
      '把开启夜视的原文和候选句贴在一起。一个写 9，一个写 12，模拟 NLI 判为冲突，先拦住。',
      '改回 9 小时，再核对一次。现在原文支持 A2。这里核对的是忠实转述，产品实际表现还要另查。'
    ],'拿原文和候选句配成一对','前提　'+source,'本地 NLI','固定前提，分别用两条英文候选作假设。核对主体、条件、数字和单位，记录支持、中立及冲突三项概率。',
    ['错误版 · '+claimB.replace('9 hours','12 hours')+'  → 冲突','修订版 · '+claimB+'  → 支持'],'对照 P03 的原始读数。若原文没说开夜视的数据，就标为信息不足，不要直接判成冲突。'],
    ['用 BGE 生成|观点语义向量','语义向量化','以后搜“夜视能撑多久”，怎么找到 A2？',[
      '把通过核对的英文 A2 送入 BGE。先保留原句和出处，方便找到后回看。',
      '模型给出一串数字，用它表示这句话的语义。这里把向量缩成 4 个数，便于观察。',
      '再把英文问题转成向量，用余弦相似度找方向接近的旧句。A2 比另一条更贴近开夜视的条件。',
      '程序找到了 A2。打开原句才能读出 9 小时，0.98 只是相似度，不是 98% 可信。'
    ],'给英文观点建一个可检索的索引','A1、A2 的完整英文句子及各自的来源 ID。','本地 BGE','用同一套模型和编码规则处理查询与观点。保留向量、原文、来源 ID 与模型版本。教学向量只展示四维。',
    ['A2   [0.8, 0.4, 0.4, 0.2]','A1   [0.6, 0.1, 0.7, 0.3]','查询  [0.9, 0.5, 0.3, 0.1]'],'用 How long does the camera run with night vision on? 检索，确认 A2 排在 A1 前，且点回 A/P03 能查到原文。'],
    ['按搜索排名|分配文章权重','排名衰减','前三篇文章，对整体结果各有多大影响？',[
      '同一个搜索问题，我们采集了 A、B、C 三篇文章。还记得 A 吗？刚才的两条观点都来自它。',
      '假设每往后一名，分量减半。先给 A 四票，再给 B 两票、C 一票。',
      '一共七票。每篇的票数除以七，就得到它在整个样本中的权重。',
      'A 占约 57.1%。下一步要拿它乘上 A 自己的话题比例。排名不会让这篇文章的结论自动变真。'
    ],'从搜索位置计算文章权重','同一查询、地区和采集时间下，已去重的搜索结果 A、B、C。','程序计算','本例每下降一名分量减半，原始值为 1、0.5、0.25。把每项除以总和，等价于将 4、2、1 分别除以 7。',
    ['A    4 / 7     57.1%','B    2 / 7     28.6%','C    1 / 7     14.3%'],'三项未舍入权重之和为 1。换一次采样要保留日期与排名，避免把一次结果当成固定规律。'],
    ['合并各篇分布|算出整体占比','共识语义分布','三篇文章合在一起，有多少在谈续航？',[
      '同一句可以同时谈续航和夜视。把句向量与两个话题比较，再做软分配。假设 A1 给续航 80%，A2 给 60%。',
      '假设 A 只有这两句，分量相同。80% 和 60% 取平均，A 的续航占比是 70%。两句的重要程度也可以不同。',
      'B 和 C 同样算，续航分别占 40% 和 25%。现在用上一步的 4、2、1 票，把各篇的贡献加起来。',
      '整个样本合计，续航 55%，夜视 45%。这是三篇样本的话题重心，不能据此说用户需求也按这个比例分布。'
    ],'先合成一篇，再合成整个样本','每句的向量、同一组话题、句子在文中的分量，以及第 5 段算出的文章权重。','程序计算','用句向量和类别代表向量算相似度，再用 Softmax 等方法分配话题份额。BGE 本身不输出下面的比例。本例只保留两个话题。',
    ['A 续航　(80% + 60%) ÷ 2 = 70%','总续航　(70% × 4 + 40% × 2 + 25% × 1) ÷ 7 = 55%','总夜视　100% − 55% = 45%'],'每句、每篇和总体的各类份额都应加起来等于 100%。把排名权重改成相等时，续航占比应变为 45%。'],
    ['保存宏观分布|与微观观点库','宏观与微观','写稿时，什么时候看比例，什么时候查原句？',[
      '同一批资料，留下两份结果。一份是整体比例，一份是可以回查出处的观点。',
      '编辑要列大纲，先看宏观分布。这个样本谈续航多一些，但它没有告诉你具体能用多久。',
      '写到“开夜视能用多久”，换到微观观点库，找到 A2，回到 A 的第 3 段读原句。',
      '整章做完。宏观分布告诉你大家在讲什么，微观观点库让你查清谁说了什么、在什么条件下说的。'
    ],'保留两份可供写稿和审核使用的结果','本次搜索样本标识、共识话题比例、原句、出处和向量索引。','写入资料库','用同一个样本编号保存话题分布和观点记录。把段落 ID 关联到原文。后续做选题分析看整体，核对具体说法查原句。',
    ['宏观　样本 S1　续航 55% · 夜视 45%','微观　S1 / A / P03 / A2　'+claimB],'分别试问“这批文章主要讨论什么”和“开夜视那次供电多久”。前者能读出分布，后者能找回 T1 的英文原文。']
  ];
  const vec=[[.8,.4,.4,.2],[.6,.1,.7,.3],[.9,.5,.3,.1]];
  const cos=(u,v)=>u.reduce((n,x,i)=>n+x*v[i],0)/(Math.hypot(...u)*Math.hypot(...v));
  const sims=vec.slice(0,2).map(v=>cos(v,vec[2]).toFixed(2));
  clips[3][3][3]=clips[3][3][3].replace('0.98',sims[0]);
  const two=x=>String(x).padStart(2,'0');
  const limit=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  const mix=(a,b,x)=>a+(b-a)*x;
  const ink='#111420',blue='#2455ff',grey='#505c73',border='#b8c9fc',light='#eaf0ff',pale='#1b968c',green='#08724e',mint='#e0f7ea',red='#bc303d',rose='#ffedef';
  let chapter=0, t=0, how=false, playing=false, stamp=0, raf=0, beat=-1,visible=false;
  const reduce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const stage=$('drawing');
  const widths=new Map();
  function measure(v,px,weight){
    const key=v+'~'+px+'~'+weight;
    if(widths.has(key))return widths.get(key);
    if(!measure.ctx&&typeof CanvasRenderingContext2D!=='undefined')measure.ctx=document.createElement('canvas').getContext('2d');
    let n=0;
    if(measure.ctx){
      measure.ctx.font=weight+' '+px+'px Arial,"PingFang SC","Microsoft YaHei",sans-serif';
      n=measure.ctx.measureText(v).width;
    }
    if(!n)n=Array.from(String(v)).reduce((s,c)=>s+(c.charCodeAt(0)>255?1:.55)*px,0);
    widths.set(key,n);return n;
  }
  function draw(){
    const W=Math.max(282,Math.round(stage.clientWidth||app.clientWidth||690));
    const small=W<520,tiny=W<380,H=small?356:310,c=W/2,pad=small?10:Math.round(Math.min(50,W*.05)),area=W-2*pad;
    if(stage.getAttribute('viewBox')!=='0 0 '+W+' '+H){
      stage.setAttribute('viewBox','0 0 '+W+' '+H);stage.style.height=H+'px';
    }
    const g=(start,end)=>ease(limit((t-start)/(end-start)));
    const a=g(0,.64),b=g(1,1.66),d=g(2,2.68),e=g(3,3.7);
    let str='';
    function group(o,fn,x=0,y=0){
      if(o<=0)return;
      str+='<g opacity="'+o+'" transform="translate('+x+','+y+')">';fn();str+='</g>';
    }
    function rect(x,y,w,h,fill='white',stroke='none',sw=1){
      if(w<=0||h<=0)return;
      str+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
    }
    function path(ds,color=blue,width=1.6,progress=1,dotted=false,fill='none'){
      if(progress<=0)return;
      str+='<path d="'+ds+'" stroke="'+color+'" stroke-width="'+width+'" fill="'+fill+'"'+(progress<1?' pathLength="1" stroke-dasharray="'+progress+' 1"':dotted?' stroke-dasharray="4 4"':'')+'/>';
    }
    const line=(x,y,l,r,color=blue,width=1.5,progress=1)=>path('M'+x+' '+y+'L'+l+' '+r,color,width,progress);
    function txt(x,y,value,size=14,color=ink,weight=500,align='middle',mx=area){
      const px=Math.min(size,size*mx/Math.max(1,measure(value,size,weight)));
      str+='<text x="'+x+'" y="'+y+'" font-size="'+px+'" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif" font-weight="'+weight+'" text-anchor="'+align+'" dy=".34em" fill="'+color+'">'+String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>';
    }
    function tag(x,y,v,on=true,w=36){
      rect(x,y-11,w,22,on?blue:light);txt(x+w/2,y,v,12,on?'white':blue,650,'middle',w-4);
    }
    function arrow(x,y,x2,y2,prop=1){
      line(x,y,x2,y2,blue,1.55,prop);
      if(prop>.91)group((prop-.91)/.09,()=>{
        const q=Math.atan2(y2-y,x2-x);
        for(const dir of [-1,1])line(x2,y2,x2-7*Math.cos(q+dir*.6),y2-7*Math.sin(q+dir*.6),blue,1.55);
      });
    }
    function battery(x,y,w,h,frac){
      rect(x,y,w,h,'white',ink,1.6);rect(x+w,y+h*.29,4,h*.42,ink);
      const span=(w-6)/4;
      for(let j=0;j<4;j++){
        rect(x+4+j*span,y+4,span-2,h-8,light);
        rect(x+4+j*span,y+4,(span-2)*limit(4*frac-j),h-8,blue);
      }
    }
    const rail=(x,y,w,k,h=12,clr=blue)=>{rect(x,y,w,h,light);rect(x,y,w*k,h,clr)};
    function camera(x,y,s){
      str+='<g transform="translate('+x+','+y+') scale('+s+')">';
      path('M-13 13V22L-26 27V31H26V27L13 22V13Z',ink,1.8,1,false,'white');
      str+='<rect x="-23" y="-30" width="46" height="49" rx="17" fill="white" stroke="'+ink+'" stroke-width="1.8"/><circle cx="0" cy="-9" r="15" fill="'+ink+'"/><circle cx="0" cy="-9" r="9.7" stroke="'+blue+'" stroke-width="2" fill="#1a2852"/><circle cx="-3" cy="-12" r="3" fill="white"/><circle cx="0" cy="12" r="2.3" fill="'+blue+'"/></g>';
    }
    function sheet(x,y,w,h){
      rect(x+4,y+4,w,h,'#edf2ff',border);rect(x,y,w,h,'white',border);rect(x,y,3,h,blue);
    }
    if(chapter===0){
      const narrow=W<625,h=narrow?132:112;
      const blockY=14,offset=pad+(small?12:21),avail=W-pad-offset-(small?10:20);
      sheet(pad,blockY,area,h);
      tag(offset,blockY+21,'P03',true,41);
      txt(offset+51,blockY+21,'文章 A　·　电池测试 T1',13,grey,550,'start',avail-54);
      const prefix='In T1, the battery powered the camera for';
      const spans=['12 hours with night vision off','and','9 hours with it on.'];
      const sz=Math.min(19,avail/measure(narrow?prefix:spans.join('  '),18,500)*18);
      txt(offset,blockY+53,prefix,sz,ink,500,'start',avail);
      const gap=measure('   ',sz,500),fw=measure(spans[0],sz,500),mw=measure(spans[1],sz,500);
      const pt=[[offset,blockY+82],[offset+fw+gap,blockY+82],[narrow?offset:offset+fw+gap*2+mw,blockY+(narrow?109:82)]];
      spans.forEach((v,i)=>{
        const [x,y]=pt[i],width=measure(v,sz,500),q=i===0?g(.44,1.14):i===2?g(1.1,1.72):0;
        if(i!==1){
          rect(x-2,y-sz*.66,(width+4)*q,sz*1.42,i===2?mint:light);
          line(x-2,y+sz*.78,x+width+2,y+sz*.78,i===2?green:blue,1.6,q);
        }
        txt(x,y,v,sz,i===1?grey:q>.5?(i===2?green:blue):ink,500,'start',avail);
      });
      const base=blockY+h,center=(base+H)/2;
      group(1-g(1.81,2.07),()=>{
        const lx=c-(small?74:116),rx=c+(small?74:116);
        camera(c,center-7,small?.81:1.07);
        [lx,rx].forEach((x,i)=>{
          const w=small?62:86,k=i?g(.95,1.72):g(.09,.89);
          battery(x-w/2,center-31,w,31,k*(i?.75:1));
          txt(x,center+24,'夜视'+(i?'开启':'关闭'),14,grey,500);
          group(k,()=>txt(x,center+49,(i?'9':'12')+' 小时',18,i?green:blue,650));
        });
      });
      const boxH=small?82:64,start=base+(H-base-2*boxH-9)/2;
      [0,1].forEach(i=>{
        const p=g(1.86+i*.23,2.52+i*.23),j=g(2.85+i*.22,3.49+i*.22);
        const y=start+i*(boxH+9),x=pad+12,v=i?'9 hours':'12 hours',tx=pad+area-12-39;
        const [xx,yy]=pt[i*2];
        group(p,()=>{
          rect(pad,y,area,boxH,'white',border);
          tag(x,y+19,'A'+(i+1),i===1,32);
          txt(x+41,y+19,i?'开启夜视':'关闭夜视',14,ink,600,'start',area-154);
          group(j,()=>{
            txt(x+119,y+19,'← P03',12,grey,500,'start',area-224);
            const first='In T1, the battery powered the camera';
            const second='for '+v+' with night vision '+(i?'on.':'off.');
            if(small){txt(x,y+44,first,14,ink,500,'start',area-20);txt(x,y+64,second,14,ink,500,'start',area-20)}
            else txt(x,y+44,first+' '+second,16,ink,500,'start',area-24);
          });
        },0,10*(1-p));
        group(limit(p*6),()=>{
          const dx=mix(xx+30,tx,p),dy=mix(yy,y+19,p);
          rect(dx-39,dy-12,78,24,i?green:blue);txt(dx,dy,v,14,'white',650);
        });
      });
    }
    if(chapter===1){
      const y=small?150:126,seg=area/3;
      tag(pad,26,'A2',true,34);txt(pad+43,26,'依存句法　/　找出句子的主干',13,grey,550,'start',area-44);
      const names=['the battery','powered','the camera'],labels=['谁 · 主语','做什么 · 动词','给谁 · 宾语'];
      [1,0,2].forEach(i=>{
        const x=pad+(i+.5)*seg,q=[b,a,d][i],active=i===1;
        if(!active){
          const aX=c+(i===0?-1:1)*seg*.16,endY=y-30;
          path('M'+aX+' '+endY+' C'+aX+' '+(y-104)+' '+x+' '+(y-104)+' '+x+' '+endY,blue,1.8,q);
          group(g(i===0?1.55:2.55,i===0?1.79:2.79),()=>{
            path('M'+(x-5)+' '+(endY-7)+'l5 7 5 -7');
            txt((x+aX)/2,y-104,i===0?'nsubj':'obj',13,blue,600);
          });
        }
        const w=Math.min(seg-6,small?128:185);
        rect(x-w/2,y-23,w,46,'white',q>.1?blue:border);
        if(q>0)rect(x-w/2,y-23,w*q,46,active?blue:light);
        txt(x,y,names[i],small?17:21,active&&a>.52?'white':ink,600,'middle',w-10);
        group(q,()=>txt(x,y+48,labels[i],small?13:15,blue,600,'middle',w-3),0,(1-q)*8);
      });
      group(d,()=>{
        txt(c,y+86,'for 9 hours with night vision on',small?16:19,grey,500);
        line(c-34,y+105,c+34,y+105,border);
      });
      group(e,()=>{
        rect(pad,H-62,area,47,mint);
        txt(c,H-39,'结构完整　✓　　数字还要回原文核对',small?14:17,green,650);
      });
    }
    if(chapter===2){
      const yy=small?121:114, row=small?65:58, off=g(2.92,3.29),right=pad+area*.78;
      sheet(pad,14,area,row*2+38);
      tag(pad+12,36,'P03',true,42);
      txt(pad+65,36,'原文 T1　/　同一块电池供电',13,grey,500,'start',area-79);
      [0,1].forEach(i=>{
        const y=yy+(i-1)*row+13,x=pad+13;
        const op=i===0?1-.6*a:1;
        group(op,()=>{
          if(i)rect(pad+6,y-24,(area-12)*a,47,light);
          txt(x,y-7,'Night vision '+(i?'ON':'OFF'),small?15:18,ink,600,'start',area*.55);
          txt(x,y+12,i?'开启夜视':'关闭夜视',12,grey,500,'start');
          txt(right,y,(i?'9':'12')+' h',small?23:27,i?blue:ink,650);
        });
      });
      const y=H-88;
      group(b,()=>{
        rect(pad,y-32,area,60,d<.3?'white':off<.5?rose:mint,d<.3?border:off<.5?red:green);tag(pad+10,y-2,'A2',true,32);
        txt(pad+52,y-2,'Night vision ON',small?14:17,ink,600,'start',area*.52-17);
        group(1-off,()=>txt(right,y-3,'12 h',small?23:27,d>.3?red:ink,650));
        group(off,()=>txt(right,y-3,'9 h',small?23:27,green,650));
      },0,14*(1-b));
      group(d,()=>{
        arrow(right,yy+43,right,y-38,d);
        group(1-off,()=>line(right-33,y-3,right+33,y-3,red,2.4,g(2.52,2.85)));
        txt(c,H-29,off<.5?'冲突　·　打开夜视是 9 小时':'支持　·　开启夜视，供电 9 小时',small?15:17,off<.5?red:green,650);
      });
    }
    if(chapter===3){
      const x=pad+5,mid=small?124:115;
      sheet(pad,13,area,64);tag(x+6,32,'A2',true,34);
      txt(x+51,32,'已核对的观点',13,grey,550,'start',area-76);
      txt(x+6,58,'T1 · 开启夜视，电池为相机供电 9 小时',small?14:17,ink,600,'start',area-22);
      const cw=Math.min(89,(area-51)/4),rowW=cw*4;
      const start=c-rowW/2;
      for(let j=0;j<9;j++){
        const from=c+(j-4)*area*.086,dx=mix(from,c,a);
        group(1-b,()=>rect(dx-2,87+a*16,4,4,blue));
      }
      group(1-b,()=>{
        rect(c-49,mid-4,98,30,blue);txt(c,mid+11,'BGE 编码',14,'white',600);
      });
      vec[0].forEach((n,i)=>{
        const q=g(1+.08*i,1.49+.08*i),dx=mix(c,start+(i+.5)*cw,q);
        group(q,()=>{
          rect(dx-cw/2+2,mid-20,cw-4,40,light,border);
          rect(dx-cw/2+2,mid+16,(cw-4)*n*q,4,blue);
          txt(dx,mid-1,n.toFixed(1),17,blue,600);
        });
      });
      group(b,()=>txt(c,mid+37,'A2 · 句向量（缩成 4 维演示）',13,grey,500));
      group(d,()=>{
        const off=small?185:174;
        if(small){
          txt(c,off-11,'How long does the camera run',15,ink,600);
          txt(c,off+6,'with night vision on?',15,ink,600);
        }else txt(c,off,'How long does the camera run with night vision on?',18,ink,600,'middle',area-6);
        txt(c,off+(small?28:21),'查询向量　[0.9, 0.5, 0.3, 0.1]',13,grey,500);
        [0,1].forEach(i=>{
          const y=off+54+i*(small?43:34),q=g(2.27+i*.11,2.92+i*.11);
          txt(pad+4,y,i?'A1  关闭':'A2  开启',13,i?grey:blue,600,'start');
          rail(pad+76,y-5,area-136,Number(sims[i])*q,10,i?'#7284ae':blue);
          txt(W-pad-3,y,sims[i],15,ink,600,'end');
        });
      });
      group(e,()=>txt(c,H-17,'检索第一名　A2　→　回看 P03',14,blue,650));
    }
    if(chapter===4){
      const ys=small?[87,158,229]:[77,139,201],w=area,barX=pad+(small?73:125),barW=w-(small?142:237);
      txt(pad,28,'搜索结果',13,grey,600,'start');
      txt(barX,28,'排名分量',13,grey,600,'start');
      txt(W-pad,28,'权重',13,grey,600,'end');
      [4,2,1].forEach((n,i)=>{
        const Y=ys[i],q=i?g(i*.16,i*.16+.48):.45+.55*a;
        group(q,()=>{
          rect(pad,Y-22,w,45,'white',border);
          txt(pad+9,Y,'#'+(i+1)+'   '+'ABC'[i],small?14:16,ink,600,'start');
          const r=g(1+.12*i,1.43+.12*i);
          for(let j=0;j<n;j++){
            const cell=barW/4,k=g(.9+i*.15+j*.08,1.35+i*.15+j*.08);
            group(k,()=>rect(barX+j*cell,Y-9,(cell-4)*k,18,i===0?blue:i===1?'#6f8fff':'#a6baff'));
          }
          const cx=barX+barW+10;
          group(r*(1-d),()=>txt(cx,Y,n+' 票',14,blue,600,'start'));
          group(d,()=>txt(W-pad-9,Y,(n/7*100).toFixed(1)+'%',small?14:17,blue,600,'end'));
        },-14*(1-q),0);
      });
      group(b,()=>{
        const v=small?283:252;
        txt(c,v,'A  4 票　+　B  2 票　+　C  1 票　=　7 票',small?14:17,ink,550);
        group(e,()=>txt(c,v+32,'A 的影响　4 ÷ 7 ≈ 57.1%',small?16:18,blue,650));
      });
    }
    if(chapter===5){
      const band=(x,y,w,k,p)=>{
        rect(x,y,w,18,'white',border);rect(x,y,w*k*p,18,blue);rect(x+w*k*p,y,w*(1-k)*p,18,pale);
      };
      const tx=pad+(small?83:102),len=area-(small?145:180);
      const bar=(y,title,num,ratio=1)=>{
        txt(pad,y,title,small?13:15,ink,600,'start');band(tx,y-9,len,num,ratio);
        txt(W-pad,y,Math.round(100*num)+'%',small?14:16,blue,650,'end');
      };
      rect(pad,18,13,13,blue);txt(pad+20,25,'续航',13,ink,600,'start');
      rect(pad+76,18,13,13,pale);txt(pad+96,25,'夜视',13,ink,600,'start');
      txt(W-pad,25,'蓝色数字为续航占比',12,grey,500,'end',area-137);
      const yA=small?113:94;
      [.8,.6].forEach((v,i)=>{
        const origin=small?76+i*72:68+i*52;
        group(1-g(1.24,1.47),()=>{
          bar(mix(origin,yA,b),'A'+(i+1)+(i?' · 开':' · 关'),v,.4+.6*a);
        });
      });
      group(g(1.37,1.67),()=>{
        bar(yA-10*d,d>.6?'A  ×  4 票':'文章 A',.7);
        group(1-g(1.98,2.33),()=>txt(c,yA+61,'(80% + 60%) ÷ 2 = 70%',small?18:22,blue,650));
      });
      const unit=small?57:47;
      [.4,.25].forEach((r,i)=>{
        const k=g(2.12+i*.18,2.57+i*.18);
        group(k,()=>bar(yA-10+unit*(i+1),i?'C  ×  1 票':'B  ×  2 票',r,k),0,10*(1-k));
      });
      group(d,()=>{
        const y=H-97;
        line(pad,y,W-pad,y,border);
        txt(c,y+21,'(70% × 4 + 40% × 2 + 25% × 1) ÷ 7',small?13:16,ink,550);
        group(e,()=>{
          band(pad,y+42,area,.55,e);
          txt(pad,y+77,'续航 55%',16,blue,650,'start');
          txt(W-pad,y+77,'夜视 45%',16,ink,600,'end');
        });
      });
      group(1-b,()=>txt(c,H-74,'一条观点可以同时谈两个话题',small?16:19,blue,600));
    }
    if(chapter===6){
      const stack=small,gap=16,w=stack?area:(area-gap)/2,h=stack?131:185,top=stack?12:36;
      const f=(idx,fn)=>{
        const x=pad+(stack?0:idx*(w+gap)),y=top+(stack?idx*(h+gap):0);
        group(.55+.45*g(.2+idx*.2,.6+idx*.2),()=>{
          const selected=idx?d:b*(1-d)+e;
          rect(0,0,w,h,'white',selected>.5?blue:border,selected>.5?1.75:1);
          rect(0,0,w*a,3,blue);
          fn(selected);
        },x,y+(1-a)*12);
      };
      f(0,()=>{
        txt(15,25,'宏观　/　话题分布',15,blue,650,'start',w-30);
        txt(15,stack?51:62,'这批文章更常谈什么？',14,ink,500,'start',w-30);
        const y=stack?70:94;
        rect(16,y,w-32,20,light);rect(16,y,(w-32)*.55*b,20,blue);rect(16+(w-32)*.55*b,y,(w-32)*.45*b,20,pale);
        group(b,()=>{
          txt(16,y+39,'续航 55%',15,blue,600,'start');txt(w-16,y+39,'夜视 45%',15,ink,600,'end');
        });
      });
      f(1,()=>{
        txt(15,25,'微观　/　原句与出处',15,blue,650,'start',w-30);
        txt(15,stack?51:62,'T1 开了夜视能用多久？',14,ink,500,'start',w-30);
        [0,1].forEach(i=>{
          const y=(stack?80:101)+i*(stack?30:39);
          if(i)rect(9,y-14,(w-18)*d,28,light);
          txt(16,y,'A'+(i+1)+'　'+(i?'开启':'关闭')+'　'+(i?9:12)+' 小时',14,i?blue:grey,600,'start',w-92);
          txt(w-15,y,'A / P03',12,i?blue:grey,500,'end');
        });
      });
      group(e,()=>{
        const y=H-(small?32:43);
        txt(c,y,'定大纲看整体，写数字查原句',small?16:20,blue,650);
      });
    }
    stage.innerHTML=str;
  }
  const titles=clips.map(z=>z[0].replace('|',''));
  const ms=4800;
  // One outline for both modes. Only the execution notes for chapter 01 have subsections.
  const panels=Array.from($('plan').children);
  const parts=document.createElement('div');
  parts.className='substeps';
  parts.setAttribute('role','group');
  parts.setAttribute('aria-label','01 提取观点的执行步骤');
  let part=0;
  const partLinks=panels.map((panel,i)=>{
    const link=document.createElement('a');
    link.href=address(0,true,i);
    link.innerHTML='<i>01.'+(i+1)+'</i><span>'+panel.dataset.name+'</span>';
    link.onclick=event=>{
      if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
      event.preventDefault();
      go(0,true,i);
    };
    parts.append(link);
    return link;
  });
  const tabs=titles.map((title,i)=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.innerHTML='<i>'+two(i+1)+'</i><span>'+title+'</span>';
    btn.setAttribute('aria-label','第'+(i+1)+'段，'+title);
    btn.onclick=()=>go(i,how,0);
    $('chapters').append(btn);
    if(i===0)$('chapters').append(parts);
    return btn;
  });
  function menu(open){
    $('toggle').setAttribute('aria-expanded',String(open));
  }
  $('toggle').onclick=()=>menu($('toggle').getAttribute('aria-expanded')!=='true');
  $('sidebar').addEventListener('keydown',e=>{
    if(e.key==='Escape'&&$('toggle').getAttribute('aria-expanded')==='true'){
      menu(false);$('toggle').focus();
    }
  });
  function syncOutline(){
    const plan=how&&chapter===0;
    parts.hidden=!plan;
    panels.forEach((panel,i)=>{
      panel.hidden=!plan||part!==i;
      if(plan&&part===i)partLinks[i].setAttribute('aria-current','page');
      else partLinks[i].removeAttribute('aria-current');
    });
    const label=plan?'01.'+(part+1)+'　'+panels[part].dataset.name:two(chapter+1)+'　'+titles[chapter];
    put('trail',label);
    put('current',label);
    menu(false);
    // A short viewport can scroll the sidebar independently of the lesson.
    const target=plan?partLinks[part]:tabs[chapter];
    const sidebar=$('sidebar');
    const bounds=sidebar.getBoundingClientRect(), active=target.getBoundingClientRect();
    if(sidebar.scrollHeight>sidebar.clientHeight){
      if(active.bottom>bounds.bottom)sidebar.scrollTop+=active.bottom-bounds.bottom+10;
      if(active.top<bounds.top)sidebar.scrollTop-=bounds.top-active.top+10;
    }
  }
  // Only the execution view reads the small, public example file. No inference or uploads.
  let examples;
  const modelButtons=Array.from($('models').children);
  function selectExample(i){
    modelButtons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
    if(!examples)return;
    const row=examples[i];
    put('location',row.location);
    put('passage',row.passage);
    put('claim',row.claim);
    put('json',JSON.stringify(row));
    put('caution',i===0?'保留“待机”这个条件。把 72 小时当成一直亮屏的时间就改了原意。':'保留“没有说明”。从资料里看不出来，不能直接得出屏幕一定会关的结论。');
  }
  let loadingSample=false;
  async function loadExample(){
    if(examples||loadingSample||typeof fetch!=='function')return;
    loadingSample=true;
    try{
      const response=await fetch('practice/01/candidates.example.jsonl');
      if(!response.ok)throw Error('Missing example file');
      const rows=(await response.text()).trim().split(/\r?\n/).map(line=>JSON.parse(line));
      if(rows.length!==2||!rows.every((r,i)=>r.model===modelButtons[i].textContent&&r.passage&&r.claim&&r.location))throw Error('Missing example row');
      examples=rows;
      selectExample(modelButtons[1].getAttribute('aria-pressed')==='true'?1:0);
    }catch{
      put('passage','暂时无法加载样例。可点下方下载链接查看原文件。');
    }finally{loadingSample=false}
  }
  modelButtons.forEach((btn,i)=>btn.onclick=()=>selectExample(i));
  function configure(){
    const z=clips[chapter];
    tabs.forEach((b,i)=>i===chapter?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    syncOutline();
    $('player').hidden=how;$('brief').hidden=!how;
    $('video').setAttribute('aria-pressed',String(!how));$('how').setAttribute('aria-pressed',String(how));
    for (const article of $('lessons').children) article.hidden=+article.dataset.unit!==chapter+1;
    document.title=two(chapter+1)+' '+titles[chapter]+' · '+(how?'执行过程':'演示交互')+' · Lee Studio';
    put('next',chapter===6?'回到 01 ↺':'下一段　'+two(chapter+2)+'　'+titles[chapter+1]+' →');
    const plan=how&&chapter===0;
    $('plan').hidden=!plan;
    $('standard').hidden=$('disclaimer').hidden=plan;
    put('datum',plan?'Momcozy　/　网页快照与人工样例':'Momcozy 选购指南　/　模拟数据');
    put('title',plan?panels[part].dataset.heading:how?z[4]:z[2]);
    if(plan)document.title='01.'+(part+1)+' '+panels[part].dataset.name+' · 执行过程 · Lee Studio';
    if(plan)loadExample();
    put('input',z[5]);put('method',z[6]);put('operation',z[7]);put('check',z[9]);
    const out=$('output');out.replaceChildren();
    for(const r of z[8]){
      const div=document.createElement('div');div.textContent=r;out.append(div);
    }
    $('back').hidden=plan&&part>0;
    $('earlier').hidden=!plan||part===0;
    if(plan&&part>0)put('earlier','← '+panels[part-1].dataset.name);
    put('continue',plan&&part+1<panels.length?'下一步　'+panels[part+1].dataset.name+' →':chapter===6?'回到 01 ↺':'下一步　'+two(chapter+2)+'　'+titles[chapter+1]+' →');
    beat=-1;
  }
  function refresh(){
    const j=Math.min(3,Math.floor(t));
    if(j!==beat){
      beat=j;put('count',two(j+1)+' / 04');put('say',clips[chapter][3][j]);
    }
    const v=Math.round(t*1000);
    $('seek').value=v;$('seek').style.setProperty('--pc',v/40+'%');
    $('seek').setAttribute('aria-valuetext','第 '+(j+1)+' 幕，进度 '+Math.round(v/40)+'%');
    $('prev').disabled=t<.02;$('forward').disabled=t>=4;
    const sec=Math.floor(t*ms/1000);
    const value=two(chapter+1)+' / 07　'+titles[chapter]+'　·　0:'+two(sec)+' / 0:19';
    if($('time').textContent!==value)put('time',value);
    if(!how)draw();
  }
  const stepwise=$('stepwise');
  function nextPause(){
    return [.91,1.91,2.91,4].find(x=>x>t+.0001) ?? 4;
  }
  let until=4;
  stepwise.onchange=()=>{
    until=stepwise.checked?nextPause():4;
    updateControls();
  };
  function updateControls(){
    put('play',playing?'Ⅱ  暂停':t>=4?'▶  再看':t?'▶  继续':'▶  播放');
    put('state',t===4?'本段结束，等你继续':stepwise.checked?(playing?'本幕播完就停':'点播放键继续看'):(playing?'播完这一段就停':'拖动进度条或点 ‹ › 逐幕查看'));
  }
  function stop(){
    cancelAnimationFrame(raf);playing=false;stamp=0;updateControls();
  }
  function tick(now){
    if(!playing||how)return;
    if(!stamp)stamp=now;
    if(now-stamp>=1000/40){
      t=Math.min(until,t+Math.min(200,now-stamp)/ms);stamp=now;refresh();
    }
    if(t>=until){stop();return}
    raf=requestAnimationFrame(tick);
  }
  function start(){
    stop();if(t>=4)t=0;
    until=stepwise.checked?nextPause():4;
    refresh();playing=true;updateControls();raf=requestAnimationFrame(tick);
  }
  function skip(to){
    stop();
    t=Math.min(4,Math.max(0,to));
    refresh();updateControls();
  }
  // Share lesson URLs, keep previous article URLs working, and never auto-advance.
  function address(i,practice,p=0){
    return '#'+(practice?'practice':'lesson')+'/'+two(i+1)+(practice&&i===0&&p?'/'+two(p+1):'');
  }
  function route(){
    if(!location.hash||location.hash==='#home')return [0,false,0];
    const m=location.hash.match(/^#(lesson|practice)\/0([1-7])$/);
    if(m)return [Number(m[2])-1,m[1]==='practice',0];
    const sub=location.hash.match(/^#practice\/01\/(\d{1,2})$/);
    if(sub)return [0,true,panels[Number(sub[1])-1]?Number(sub[1])-1:0];
    location.replace('library.html'+location.search+location.hash);
    return null;
  }
  const initial=route();
  if(!initial)return;
  let auto=false;
  function enter(i,practice,p,initialLoad=false){
    const reset=initialLoad||i!==chapter;
    stop();chapter=i;how=practice;part=p;
    if(reset)t=reduce ? .91 : 0;
    configure();refresh();updateControls();
    if(!initialLoad){
      $('title').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
    auto=!reduce&&!how&&t===0;
    if(auto&&!document.hidden&&(visible||!window.IntersectionObserver)){
      auto=false;start();
    }
  }
  function go(i,practice,p=0){
    if(i===chapter&&practice===how&&p===part){
      if($('toggle').getAttribute('aria-expanded')==='true'){
        menu(false);$('title').focus({preventScroll:true});
      }
      return;
    }
    history.pushState(null,'',address(i,practice,p));
    enter(i,practice,p);
  }
  function followHistory(){
    const dest=route();
    if(dest&&(dest[0]!==chapter||dest[1]!==how||dest[2]!==part))enter(...dest);
  }
  window.addEventListener('popstate',followHistory);
  window.addEventListener('hashchange',followHistory);
  $('how').onclick=$('implement').onclick=$('apply').onclick=()=>go(chapter,true,part);
  $('video').onclick=$('back').onclick=()=>go(chapter,false,part);
  $('next').onclick=()=>go((chapter+1)%7,false);
  $('earlier').onclick=()=>go(0,true,Math.max(0,part-1));
  $('continue').onclick=()=>{
    if(chapter===0&&part+1<panels.length)go(0,true,part+1);
    else go((chapter+1)%7,true);
  };
  $('play').onclick=()=>playing?stop():start();
  $('replay').onclick=()=>{t=0;start()};
  $('prev').onclick=()=>skip(beat<=0?0:beat-.09);
  $('forward').onclick=()=>skip(beat===3?4:beat+1.91);
  $('seek').oninput=()=>skip(+$('seek').value/1000);
  app.addEventListener('pointerdown',()=>{auto=false},{capture:true});
  app.addEventListener('keydown',()=>{auto=false},{capture:true});
  if(window.ResizeObserver){
    const ro=new ResizeObserver(()=>{if(!how)draw()});ro.observe($('screen'));
  }else window.addEventListener('resize',()=>{if(!how)draw()});
  if(window.IntersectionObserver){
    const io=new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      if(!visible&&playing)stop();
      if(visible&&auto&&!document.hidden&&!how){auto=false;start()}
    },{threshold:.12});
    io.observe($('screen'));
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&playing)stop();
    else if(!document.hidden&&visible&&auto&&!how){auto=false;start()}
  });
  enter(...initial,true);
})();
