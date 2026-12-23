// All scenes are pure functions of the playhead. Seeking backwards reconstructs the same frame.
window.drawGeoLesson=function(n,{W,H,small,pad,area,c,t,a,b,d,e,g,group,rect,txt,line,arrow,rail,path,ink,blue,grey,border,light,red,green,mint,rose}){
  const teal='#127d78',amber='#93540b',cream='#fff5e0',f=small?14:17;
  const x=r=>pad+r*area, h=H-100;
  const label=(r,y,s,size=f,color=ink,width=1,weight=600)=>txt(x(r),y,s,size,color,weight,'middle',area*width-4);
  const box=(r,y,w,s,fill='white',color=ink,height=40,size=f)=>{
    rect(x(r-w/2),y-height/2,area*w,height,fill,fill==='white'?border:'none');
    label(r,y,s,size,color,w-.025);
  };
  const enter=(p,fn,dx=0,dy=10)=>group(p,fn,dx*(1-p),dy*(1-p));
  const reveal=(y,s,p=d,color=blue)=>enter(p,()=>label(.5,y,s,f,color));
  const end=(s,col=green,p=e)=>enter(p,()=>box(.5,H-33,1,s,col===red?rose:col===green?mint:light,col,44,small?15:18));
  const top=s=>{label(.5,26,s,small?15:19,ink);line(pad,49,W-pad,49,border)};
  const bar=(y,name,v,str,p,col=blue)=>{
    label(.13,y,name,small?13:15,ink,.26);
    rail(x(.29),y-7,area*.49,v*p,14,col);
    group(p,()=>label(.9,y,str,small?14:17,col,.2));
  };
  const rows=(i,count=3)=>79+i*(H-173)/(count-1);
  const stack=(y,p,v,name)=>{
    label(.12,y,name,14,grey,.23);
    rect(x(.25),y-16,area*.74,32,light);
    rect(x(.25),y-16,area*.74*v*p,32,blue);
    rect(x(.25+.74*v*p),y-16,area*.74*(1-v)*p,32,teal);
    group(p,()=>{
      label(.25+.37*v,y,+(100*v).toFixed(1)+'%',14,'white',.72*v);
      label(.62+.37*v,y,+(100*(1-v)).toFixed(1)+'%',14,'white',.72*(1-v));
    });
  };
  if(n===8){
    top('两堵混凝土墙　/　可用距离和卡顿');
    const points=[['距离',.94],['卡顿',.86],['墙体',.78],['颜色',.12]];
    const move=g(.55,1.3);
    enter(1-move,()=>{
      box(.17,114,.31,'用户疑问',light,blue);
      arrow(x(.33),114,x(.64),114,a);
      box(.82,114,.33,'T2 记录',mint,green);
      reveal(H-116,'20 m → 12 m　·　1 次 → 3 次',a);
    });
    enter(move,()=>{
      points.forEach(([s,v],i)=>bar(rows(i,4),'V'+(i+1)+' '+s,v,v.toFixed(2),g(1.04+i*.13,1.5+i*.13),i===3&&d>.3?red:blue));
      const j=x(.29+.49*.60);
      line(j,57,j,H-69,ink,1.75,d);
      group(d,()=>label(.584,H-66,'0.60',12,ink,.18));
    });
    end('V1、V2、V3 留下　·　V4 离题',blue);
  }
  if(n===9){
    top('V1　两堵墙后，可用距离从 20 m 降至 12 m');
    const pos=[2,0,1],data=[['C3  外观',.36],['C1  墙体',.64],['C2  布局',.41]];
    data.forEach(([s,v],i)=>{
      const y=rows(i)*(1-d)+rows(pos[i])*d;
      enter(.4+.6*a,()=>{
        if(i===1)rect(pad,y-19,area*d,38,light);
        bar(y,s,v,v.toFixed(2),g(.85+i*.17,1.4+i*.17),i===1?blue:grey);
      },20,0);
    });
    end('C1 最近　·　没有给出 T2 的读数',blue);
  }
  if(n===10||n===11){
    top(n===10?'把最高相似度放到分区尺上':'单句差值　Δ = 1 − s');
    const states=n===10?
      [['相似度越高，越靠右',.4,blue],['小明买了红车 ↔ 没买',.94,red],['要先查证据',.83,amber],['V1　距离对照',.64,green]]:
      [['同题的另一句',.83,blue],['1 − 0.83 = 0.17',.83,blue],['0.17 先不计入增益',.83,amber],['V1　1 − 0.64 = 0.36',.64,green]];
    let s=states[0][1];
    [b,d,e].forEach((p,i)=>s+=(states[i+1][1]-states[i][1])*p);
    const j=Math.min(3,Math.floor(t)), y=small?160:142;
    label(.5,79,states[j][0],f,states[j][2]);
    const u=.06+.88*s;
    if(n===10){
      [[0,.7,'#b8ebd8'],[.7,.2,'#ffdc92'],[.9,.1,'#c9d5ff']].forEach(([r,w,color])=>rect(x(.06+.88*r),y,.88*w*area,21,color));
    }else{
      rect(x(.06),y,.88*area,21,light);rect(x(.06),y,.88*area*s,21,blue);
      rect(x(u),y,.88*area*(1-s)*b,21,d>.5&&e<.5?'#e3ab48':teal);
    }
    [0,.7,.9,1].forEach(v=>{let j=x(.06+v*.88);line(j,y+21,j,y+27,grey);txt(j,y+39,v.toFixed(v===0||v===1?0:2),12,grey,550)});
    line(x(u),y-9,x(u),y+22,ink,2);label(u,y-22,s.toFixed(2),17,ink,.19);
    label(.5,H-83,n===10?['新增　/　待查冲突　/　冗余','高相似也可能是否定句','0.70 ≤ s < 0.90','0.64 < 0.70'][j]:'蓝色是相似度，剩余长度是差值',f,grey);
    end(n===10?'新增候选　→　下一步算差值':'留下 0.36　→　查证据');
  }
  if(n===12){
    top('T2　可用距离减少 (20 − 12) ÷ 20 = 40%');
    const src=[['E1 测试表','20 m → 12 m','支持',green,mint],['E2 复核报告','相同条件，少 40%','支持',green,mint],['E3 用户评论','隔墙会卡','中立',grey,light]];
    src.forEach(([name,v,out,col,fill],i)=>{
      const y=rows(i);
      enter(.45+.55*a,()=>box(.16,y,.32,name,'white',ink));
      const p=g(.95+i*.16,1.42+i*.16);
      enter(p,()=>box(.54,y,.41,v,light,blue),-area*.2,0);
      enter(d,()=>box(.88,y,.21,out,fill,col),-16,0);
    });
    end('说“会卡”不能证明距离少了 40%',blue);
  }
  if(n===13){
    top('分量 × 支持概率　/　逐条累加');
    const v=[.6,.3,.1],support=[.95,.80,.10];
    v.forEach((w,i)=>{
      const y=rows(i),p=g(.1+i*.17,.6+i*.17);
      label(.05,y,'E'+(i+1),15,ink,.1);
      rect(x(.13),y-11,area*.36,22,light);
      rect(x(.13),y-11,area*.36*w/.6*(.35+.65*p),22,blue);
      enter(b,()=>label(.65,y,w.toFixed(2)+' × '+support[i].toFixed(2),f,ink,.3));
      enter(d,()=>label(.91,y,(w*support[i]).toFixed(2),f,green,.18));
    });
    end('支持 0.82　·　冲突 0.05　·　中立 0.13');
  }
  if(n===14){
    top('同样资料　/　隔墙 15 米，推荐 X 吗？');
    const y=H*.59;
    [0,1,2].forEach(i=>enter(b,()=>{
      box((i+.5)/3,y,.30,['不推荐','推荐','不确定'][i],i===0?light:'white',i===0?blue:grey,64);
    }));
    for(let i=0;i<5;i++){
      const r=(i+.5)/5, k=i===4?.833:.095+i*.048;
      const px=x(r+(k-r)*b+(r-k)*e),py=90+(y-47-90)*b;
      const color=e>.6?grey:i===4?amber:blue;
      const w=Math.min(26,area*(.078-.039*b+.039*e));
      rect(px-w/2,py-w/2,w,w,color);
      if(b<.2)txt(px,py,i+1,12,'white',650);
    }
    group(e,()=>box(.5,y,1,'五份都答“资料不足”',light,ink,64));
    group(d*(1-e),()=>label(.5,H-73,'4 / 0 / 1　→　H ≈ 0.455',f,blue));
    end('H = 0　·　回答一致，仍缺证据',blue);
  }
  if(n===15||n===18){
    const link=n===18, z=link?2.2:2.571, score=1/(1+Math.exp(-z));
    top(link?'两端的图向量　[1, 1] 与 [1.2, 1.0]':'支持 0.82　冲突 0.05　覆盖 2/3　熵 0.455');
    reveal(77,link?'1 × 1.2 + 1 × 1 = 2.2':'3S − 2C + 覆盖 − H ≈ 2.571',Math.max(.3,b));
    const X=v=>x(.1+.8*(v+5)/10),Y=v=>H-86-(H-197)*v;
    line(X(-5),Y(0),X(5),Y(0),border);
    line(X(0),Y(0),X(0),Y(1),border);
    [-5,0,5].forEach(v=>txt(X(v),Y(0)+13,v,12,grey,500));
    let ds='';
    for(let i=-50;i<=50;i++)ds+=(i===-50?'M':' L')+X(i/10)+' '+Y(1/(1+Math.exp(-i/10)));
    path(ds,blue,2.8,.3+.7*a);
    const px=X(z*d), py=Y(1/(1+Math.exp(-z*d)));
    group(b,()=>{line(px,Y(0),px,py,green,1.5);rect(px-5,py-5,10,10,green)});
    group(d,()=>txt(px-10,py-1,score.toFixed(3),17,green,650,'end'));
    end(link?'0.90 过线　·　先列为待查关系':'0.36 × 0.929 ≈ 0.334');
  }
  if(n===16){
    top('蓝色　距离　　　绿色　卡顿');
    stack(85,.5+.5*a,.8,'旧库');
    enter(b*(1-d),()=>{stack(143,1,.75,'V1');stack(200,1,.15,'V2')});
    enter(d,()=>stack(151,1,.482,'新稿'));
    reveal(212,'共同中点　64.1% / 35.9%',d);
    end('EC-JSD ≈ 0.081　·　重心发生变化');
  }
  if(n===17||n===20){
    const test=n===20,y=H-136;
    top(test?'核对缺口 A　/　关系与证据':'只从旧句取边　/　G0 局部');
    const pts=[.2,.8];
    box(.5,86,.41,'室内测试',light,blue,39);
    pts.forEach((r,i)=>{
      const p=test?1:i?d:b;
      line(x(.5),106,x(r),y-23,blue,2,p);
      group(p,()=>label(i?.72:.28,117,i?'记录 B':'记录 A',12,grey,.21));
      box(r,y,.38,i?'X 可用距离':'两堵混凝土墙','white',ink,43);
    });
    const edge='M'+x(.2)+' '+(y+22)+' Q'+c+' '+(y+98)+' '+x(.8)+' '+(y+22);
    path(edge,grey,1.8,test?1:e,true);
    if(test)path(edge,green,3,e);
    group(test?b:e,()=>box(.5,y+53,.53,test?'T2　20 m → 12 m':'关系待查',test&&e>.6?mint:'white',test&&e>.6?green:ink,33,14));
    if(test)group(d,()=>box(.5,86,.65,'S 0.82　/　R 0.929',mint,green,40));
    end(test?'A 已填补　·　候选图增加一条实线':'有共同邻居，还没有直接证据',test?green:blue);
  }
  if(n===19||n===22||n===23){
    const data={
      19:['缺口 A　/　四项一起考虑',['预测分','中心性','相关性','稀缺项'],[.9,.5,.8,1.609],'0.90 × 0.50 × 0.80 × 1.61 ≈ 0.58'],
      22:['V1 至 V4　/　单句有效贡献',['V1 距离','V2 卡顿','V3 重复','V4 跑题'],[.334,.30,0,0],'(0.334 + 0.300 + 0 + 0) ÷ 4 ≈ 0.159'],
      23:['总分　/　三项加分，一项扣分',['结构洞','宏观差异','单句平均','语义熵'],[.409,.016,.048,-.046],'0.409 + 0.016 + 0.048 − 0.046 ≈ 0.427']
    }[n];
    top(data[0]);
    data[1].forEach((s,i)=>{
      const v=data[2][i],p=g([0,.85,1.78,2.25][i],[.58,1.46,2.31,2.84][i]);
      bar(rows(i,4),s,Math.abs(v)/(n===19?1.61:.45),v.toFixed(n===19?2:3),p,v<0?red:v===0?grey:blue);
    });end(data[3]);
  }
  if(n===21){
    top('A 距离　/　B 卡顿　/　C 金属门');
    const vals=[.58,.32,.20];
    let l=.03;
    vals.forEach((v,i)=>{
      const w=.94*v/1.1;
      const fill=i===2?'#e1e6f1':i===1?'#d6f4ed':light;
      const off=i===2?0:i===1?b*(1-e):b;
      rect(x(l),78,w*area-2,64,fill);
      rect(x(l),78,w*area-2,64*off,i===0?blue:teal);
      label(l+w/2,98,'ABC'[i],f,off>.48?'white':ink,w);
      label(l+w/2,123,v.toFixed(2),f,off>.76?'white':ink,w);
      l+=w;
    });
    reveal(175,'基础　0.58 + 0.32 = 0.90',b);
    reveal(216,'归一化　0.90 ÷ (1.10 + ε) ≈ 81.8%',d,teal);
    end('Top-1 只看 A　·　记入 0.58');
  }
  if(n===24||n===25){
    const report=n===25;
    top(report?'T2-demo-v1　/　从一句话查回整稿':'按顺序检查　/　任一硬条件失败即停止');
    const steps=report?[
      ['观点','V1　距离缩短 40%'],['证据','C1 旧句　·　E1、E2 复核'],['贡献','R 0.929　·　增益 0.334　·　缺口 A']
    ]:[['硬条件','整稿相关　·　无硬冲突'],['最低线','覆盖 0.818　·　总分 0.427'],['复核','核心证据达标　·　无需重写']];
    steps.forEach(([title,msg],i)=>{
      const y=rows(i),p=[.5+.5*a,b,d][i];
      if(i)arrow(x(.115),rows(i-1)+21,x(.115),y-20,p);
      enter(p,()=>{
        box(.115,y,.23,title,blue,'white',38,14);
        box(.635,y,.73,msg,'white',ink,38,f);
      },20,0);
    });
    end(report?'附上四项得分、规则与编辑建议':'PASS　通过本次教学审核');
  }
  if(n===26){
    top('KTC 场景　/　切到 B，什么时候停表？');
    const k=g(1,1.66), y=small?123:112;
    const monitor=(pos,name,on)=>{
      const w=Math.min(155,area*.32);
      rect(x(pos)-w/2,y-40,w,64,'white',ink,2);
      rect(x(pos)-w/2+5,y-35,w-10,54,light);
      group(on,()=>rect(x(pos)-w/2+5,y-35,w-10,54,blue));
      label(pos,y-8,name,18,on>.5?'white':ink,.25);
      line(x(pos),y+25,x(pos),y+34,ink,3);
      line(x(pos)-17,y+35,x(pos)+17,y+35,ink,3);
    };
    monitor(.2,'A',1-a);monitor(.8,'B',a);
    arrow(x(.4),y-8,x(.6),y-8,a);
    box(.2+.6*k,y+67,.36,'键盘 + 鼠标',k===1?mint:light,k===1?green:blue,32,14);
    group(a*(1-b),()=>label(.5,H-84,'画面已到 B，键鼠还在 A',f,red));
    group(b,()=>label(.5,H-84,d>.5?'分开操作 11 秒　/　一键 3 秒':'画面、键鼠都到 B，停表',f,green));
    end('单次相差 8 秒　·　另记首次设置时间');
  }
  if(n===27){
    top('20 个使用日　/　哪种办法更省时间？');
    const daily=Math.round(2+8*d);
    const one=600+60*daily, separate=220*daily;
    label(.5,81,'每天切换 '+daily+' 次',f,blue);
    const duration=v=>Math.floor(v/60)+'′'+String(v%60).padStart(2,'0')+'″';
    bar(125,'分开切换',separate/2200,duration(separate),a);
    bar(178,'一键切换',one/2200,duration(one),b,teal);
    rect(x(.29),171,area*.49*600/2200*b,14,amber);
    enter(b,()=>label(.5,H-86,'棕色部分　·　首次多花 10 分钟',f,amber));
    end('每天 10 次，一键方案共省 16 分 40 秒');
  }
  if(n===28){
    top('Divoom 场景　/　同一个图标，网格多细？');
    const side=Math.min(area*.4,134),cy=small?153:138;
    const pixel=(pos,num,opacity)=>group(opacity,()=>{
      const unit=side/num;
      rect(x(pos)-side/2,cy-side/2,side,side,light);
      for(let i=0;i<num;i++)for(let j=0;j<num;j++){
        const u=(i+.5)/num-.5,v=(j+.5)/num-.5;
        const r=Math.hypot(u,v);
        if((r<.42&&r>.36)||(Math.abs(Math.abs(u)-.14)<.04&&Math.abs(v+.1)<.05)||(v>.055&&r>.19&&r<.24))
          rect(x(pos)-side/2+i*unit,cy-side/2+j*unit,unit+.1,unit+.1,blue);
      }
      label(pos,cy+side/2+22,num+' × '+num,f,blue,.44);
    });
    pixel(.25,16,.65+.35*a);pixel(.75,32,b*(1-d));pixel(.75,64,d);
    end('想知道一米外能否认出？还要做识读实验');
  }
};
