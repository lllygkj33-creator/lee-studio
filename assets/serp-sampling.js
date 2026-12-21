;(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const set=(id,s)=>$(id).textContent=s;
 const press=(id,n)=>$(id).querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
 const group=(id,fn)=>$(id).querySelectorAll('button').forEach((b,i)=>b.onclick=()=>fn(i));
 const letter='ABCD';
 const pages=['A 专用屏','B 远程','C 信号','D 酒店'];
 const scores=[4,2,1];
 const percent=v=>(v*100).toFixed(2)+'%';
 const bar=v=>percent(v)+'<span class="track"><i style="width:'+v*100+'%"></i></span>';
 let days=7,active=3,repeated=false;
 function draw(){
  const week=['DBA','ABC','ABC','CBA','ABC','ABC','ABC'];
  if(repeated) for(const i of [2,4,6])week[i]='DBC';
  const tickets=pages.map((_,i)=>week.map(day=>scores[day.indexOf(letter[i])]||0));
  const totals=tickets.map(a=>a.slice(0,days).reduce((s,v)=>s+v,0));
  const hits=tickets.map(a=>a.slice(0,days).filter(Boolean).length);
  const total=7*days;
  const chosen=totals[active];
  press('days',[1,3,7].indexOf(days));press('follow',active);press('pattern',+repeated);
  let html='<span class="label">名次</span>'+week.map((_,d)=>'<span class="'+(d<days?'day':'inactive')+'">'+(d+1)+'日</span>').join('');
  scores.forEach((s,r)=>{
   html+='<span class="label">第'+(r+1)+' · '+s+'票</span>';
   html+=week.map((line,i)=>'<span class="'+(i>=days?'inactive':letter[active]===line[r]?'selected':'')+'">'+line[r]+'</span>').join('');
  });
  $('week-grid').innerHTML=html;
  set('count',pages[active]+' · '+days+' 天里有 '+hits[active]+' 天进入前三');
  $('daily').innerHTML='<span class="label">得票</span>'+tickets[active].map((t,i)=>'<span class="'+(i>=days?'inactive':t?'selected':'')+'">'+(i>=days?'–':t)+'</span>').join('');
  set('addition',tickets[active].slice(0,days).join(' + ')+' = '+chosen+' 票');
  set('average',chosen+' ÷ '+total+' ≈ '+percent(chosen/total));
  set('span-label',days===1?'当前 1 天':days+' 天平均');
  $('weekly').innerHTML=pages.map((label,k)=>'<tr class="'+(k===active?'focus':'')+'"><td>'+label+'</td><td>'+hits[k]+' / '+days+'</td><td>'+bar(tickets[k][0]/7)+'</td><td class="'+(totals[k]===Math.max(...totals)?'best':'')+'">'+bar(totals[k]/total)+'</td></tr>').join('');
  const prefix=days+' 天共分 '+total+' 票。';
  const cmp=totals[3]>totals[1]?'D 的份额更高。':'B 的份额更高。';
  set('take',prefix+'D 酒店拿到 '+totals[3]+' 票，B 远程拿到 '+totals[1]+' 票。'+cmp);
  const top=pages[totals.indexOf(Math.max(...totals))];
  set('brief',days===1?'只看一天，D 排第一。点“看满 7 天”，判断这是不是常态。':'这 '+days+' 天里，'+top+' 的平均权重最高。'+(totals[3]>totals[1]?'酒店文章多次靠前，值得进一步核对出行需求。':'酒店文章只在首日出现。先把它当作选题线索，再到用户需求库里查证。'));
 }
 function reset(){days=7;active=3;repeated=false;draw()}
 group('days',i=>{days=[1,3,7][i];draw()});
 group('follow',i=>{active=i;draw()});
 group('pattern',i=>{repeated=!!i;days=7;active=3;draw()});
 $('week-reset').onclick=reset;
 draw();
 const scenarios=[
  ['Can I connect my baby monitor to hotel Wi-Fi that requires a browser sign-in?',
   'D 提到了酒店联网。现有摘要只写了“可以连接 Wi-Fi”，没说明要先打开网页做认证时怎么办。',
   '住酒店时，手机能跳出登录页，摄像头却没法点“同意”。用户想知道这台设备还能不能用。',
   '模拟线索 · Reddit 旅行讨论、品牌售后工单',
   '查对应型号说明书，并在有网页登录要求的测试网络中分别验证摄像头联网和本地专用屏。',
   '分开记录联网、看本地画面和远程查看。不能从其中一项推断另两项。',
   'Does this baby monitor work on hotel Wi-Fi with a login page?',
   '写清测试的型号和酒店网络类型，分开回答专用屏能否看、手机能否远程看。',
   '找同型号的认证网络测试，记录哪些步骤能完成、卡在哪一步。'],
  ['Why does my baby monitor lose its signal through two walls?',
   'C 介绍室内信号和墙体的关系。读者家里的两堵墙是什么材料、隔了多远，还不清楚。',
   '买家说厨房里看不到画面，回到卧室门口又恢复了。这个场景值得测，但还无法锁定原因。',
   '模拟线索 · Amazon 评价、Shopify 店铺评论',
   '对照同一台设备在无遮挡、一堵墙、两堵墙时的表现。记录距离、墙体材质和连接模式。',
   '一次家庭测试只能说明该环境下的表现，不能给所有住宅承诺同一距离。',
   'How does this monitor perform through two walls?',
   '列出户型、墙体、距离和实测结果，让读者对照自己的使用条件。',
   '固定型号和测量距离，补一组有无遮挡的对照记录。'],
  ['Can two parents watch the same baby monitor at the same time?',
   'B 讲手机远程查看。手机能看、能邀请家人、两人能同时看，是三个不同问题。',
   '家里一位家长打开 App 后，另一位家长担心自己的画面会不会断开。',
   '模拟线索 · Shopify 店铺评论、品牌售后工单',
   '查共享权限说明，用两部手机和两个获授权的账号测试同一设备同时观看。',
   '写明型号、App 版本和账号权限。能添加成员不等于能同时观看。',
   'Can two phones view the same monitor simultaneously?',
   '按账号类型说明可用步骤、同时在线限制以及测试版本。',
   '核对授权和并发限制，补两个账号同时观看的实测。']
 ];
 let s=0;
 function route(){
  const a=$('voices').checked,b=$('records').checked,c=scenarios[s];
  set('route',a?(b?'可以进大纲，按证据写':'有需求，先补证据'):(b?'有材料，先核对需求':'先放入待查清单'));
  set('decision',a?(b?'把能回答的部分写成 H2，并保留原始出处。':'保留读者的问题，暂时不下产品结论。'):(b?'先看这件事是否影响目标读者的购买或使用决定。':'查用户原话和对应产品资料，不能只凭搜索排名决定。'));
  set('work-label',a&&b?'候选 H2':'编辑下一步');
  $('work').replaceChildren();
  if(a&&b){
   const line=document.createElement('b');line.lang='en';line.textContent=c[6];$('work').append(line,document.createElement('br'),c[7]);
  }else set('work',a?c[8]:'搜索相关评论和去重后的售后记录，保留型号、使用环境和具体障碍。');
 }
 function choose(i){
  s=i;press('cases',s);
  ['customer','market','signal','signal-source','test','limits'].forEach((id,j)=>set(id,scenarios[s][j]));
  $('voices').checked=$('records').checked=false;route();
 }
 group('cases',choose);
 $('voices').oninput=$('records').oninput=route;
 $('case-reset').onclick=()=>choose(0);
 choose(0);
})();
