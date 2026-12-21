(()=>{
'use strict';
const data={"docs":["When shopping for Christmas gifts, start with a budget for each person on your list. Check shipping deadlines and return policies before you order.","For a Christmas gift for your girlfriend, think about the hobbies and memories you share. A photo book of your trips or tickets to see her favorite band could make the gift personal.","In a romantic relationship, a partner may feel understood when you listen closely and remember small details. For example, your girlfriend might appreciate it when you recall a story she told you."],"questions":["What should I get my girlfriend for Christmas? Top 10 gift ideas.","How can I show my girlfriend that I listen and understand her?","What are 10 personal Christmas gift ideas for my girlfriend based on her hobbies and our shared memories?","How do I set a budget for Christmas gifts?","How early should I order Christmas gifts to make sure they arrive on time?","What should I check before ordering Christmas gifts online?"],"scores":[[[0.27813493075077095,0.6883400870865836,0.20524427632227227],[-0.005989892753834676,0.4671060708645634,0.5220903961937915],[0.25695677962346547,0.731461290198058,0.324235867328152],[0.772428377483507,0.41276641169160344,0.06752635236625057],[0.554505802846967,0.1966435005180587,0.06725209221311015],[0.617571057549963,0.3138954063044276,0.08320842018046935]],[[0.5260741120586064,0.6861270551065592,0.4853525443624377],[0.36965641613767825,0.5730424205207539,0.7167399423814662],[0.4727665052539397,0.7557883374599778,0.5091340464552208],[0.7118450417782627,0.5181928785261501,0.3817597307552072],[0.7080981371925675,0.48013365037302536,0.36926060955046297],[0.7388601152272091,0.5417401106936026,0.3679205173693643]]]};
const get=id=>document.getElementById('gift-'+id);
const sourceNames=['① 圣诞购买指南','② 女朋友礼物指南','③ 恋爱心理'];
const short=['① 购买','② 礼物','③ 心理'];
const sourceNotes=['给每个人定预算，下单前查看发货期限和退货规则。','根据她的爱好和共同回忆选礼物，例如旅行相册或喜欢的乐队的演出票。','认真听她讲话，记住她说过的小事，可能让她觉得被理解。'];
const cases=[
 ['整篇文章','圣诞节送女朋友什么？十大礼物推荐','先读②，确定推荐方向。①能补预算和配送，③能帮助解释什么叫用心。先把它们都留在库里。','②只给了相册和演出票两个例子。写满十款之前，还得逐项找产品资料。','有读者在找圣诞节给女朋友的礼物清单。','十个推荐都有具体出处、适用对象和选择理由。'],
 ['如何表达用心','怎么让女朋友感到我在认真听她说话？','③解释“记得她说过的细节”。再看②，把这个想法写具体。比如她提过最喜欢的乐队，就可以去查那场演出。','这是送礼思路，不能据此断言每个人都会喜欢演出票。若要写心理学结论，还要核对可靠研究。','有读者担心礼物缺少心意。','有能说明送礼思路的实例，涉及心理学结论时已核对研究。'],
 ['十款礼物推荐','哪些圣诞礼物能体现她的爱好和我们的共同回忆？','先看②的旅行相册和演出票。③可以帮你写清“为什么选它”，比如相册里放她常提起的那次旅行。','这段只提供两种思路。还缺其余八款的资料，也缺每款的实际价格和购买条件。','读者希望按爱好和回忆来挑选礼物。','每个推荐都已核实，并能说明适合谁。'],
 ['预算怎么定','买圣诞礼物时，怎样安排预算？','①建议先给每位收礼人设预算。先写怎么做预算，再回到②挑符合预算的礼物。','没有具体价格。写“50 美元以内”前，先查目标市场的售价、运费和币种。','读者有预算限制，需要比较花费。','文章列出的价格、币种和额外费用都已核对。'],
 ['提前多久买','最晚什么时候下单，才能在圣诞节前收到？','①提醒你查发货截止日期。定制相册可能还有制作时间，可以把制作、发货和送达分开核对。','这段没有具体日期。不能推断提前几天一定送到，得查当年商家对目的地的配送说明。','读者担心圣诞节前收不到。','有当年商家针对收货地区、商品和配送方式的时效说明。'],
 ['网购前检查','网上买圣诞礼物，下单前要检查什么？','①明确提到发货期限和退货规则。可以把它写成下单前的两项检查。','如果要说某家店能不能退定制礼物，还得回到该商品的退换政策。','读者有网购或退换方面的问题。','已核对相应商品的配送与退换条款。']
];
let chosen=0,model=0,doc=1;
const scores=()=>data.scores[model];
const order=a=>[0,1,2].sort((i,j)=>a[j]-a[i]);
const rank=(a,k)=>order(a).indexOf(k)+1;
const tag=i=>i?'H2 · 0'+i:'主 Query';
function mark(group,index){
 get(group).querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
function inspect(i){
 doc=i;
 get('rows').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-expanded',i===k));
 get('source').hidden=i<0;
 if(i<0)return;
 get('doc-title').textContent=sourceNames[i]+' · 英文原段';
 get('doc').textContent=data.docs[i];get('translation').textContent=sourceNotes[i];
}
function meter(a,i,current){
 const n=rank(a,i),v=a[i],p=rank(scores()[0],i),delta=p-n;
 const movement=!current||!chosen?'':delta>0?' ↑'+delta:delta<0?' ↓'+(-delta):' 不变';
 return '<span class="'+(n===1?'winner':'')+'">'+v.toFixed(4)+'<span class="meters"><i style="left:'+(5+Math.min(v,0)*95)+'%;width:'+Math.abs(v)*95+'%"></i></span><small>第 '+n+' 名'+movement+'</small></span>';
}
function decide(){
 if(!get('need'))return;
 const a=get('need').checked,b=get('proof').checked;
 get('status').textContent=a?(b?'可以进入写作计划。按已核对的范围写。':'先补资料。读者有疑问，但现有证据还不够。'):(b?'先确认需求。手里有材料，还不知道谁需要。':'先保留为选题想法，需求和证据都有待核实。');
}
function render(){
 const a=scores()[chosen],base=scores()[0],top=order(a)[0],p=rank(base,top);
 mark('models',model);mark('chapters',chosen);
 get('title').textContent=cases[chosen][1];get('query').textContent=data.questions[chosen];
 get('active').textContent=chosen?'H2 · 0'+chosen:'当前 · 主问题';
 get('rows').innerHTML=sourceNames.map((s,i)=>'<button class="scoreline" type="button" aria-controls="gift-source"><span>'+s+'<small>查看原文</small></span>'+meter(base,i,false)+meter(a,i,true)+'</button>').join('');
 get('rows').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>inspect(k===doc?-1:k));
 inspect(top);
 get('result').textContent=chosen?(p===1?sourceNames[top]+' 仍排第一。':sourceNames[top]+' 从主问题的第 '+p+' 名升到第 1 名。'):'整篇先读②。切到“如何表达用心”，看③的名次。';
 get('advice').textContent=cases[chosen][2];get('missing').textContent=cases[chosen][3];
 get('matrix').innerHTML=cases.map((c,i)=>'<tr class="'+(chosen===i?'chosen':'')+'"><td>'+c[0]+'</td>'+order(scores()[i]).map(k=>'<td>'+short[k]+'</td>').join('')+'</tr>').join('');
 if(get('need')){
  get('ask').textContent=cases[chosen][4];get('evidence').textContent=cases[chosen][5];
  get('need').checked=get('proof').checked=false;decide();
 }
}
cases.forEach((c,i)=>{
 const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+tag(i)+'</span>'+c[0];
 b.onclick=()=>{chosen=i;render()};get('chapters').append(b)
});
get('models').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{model=i;render()});
get('next').onclick=()=>{chosen=(chosen+1)%cases.length;render()};
if(get('need')){get('need').oninput=get('proof').oninput=decide;get('reset').onclick=()=>{get('need').checked=get('proof').checked=false;decide()}}
render();
})();
