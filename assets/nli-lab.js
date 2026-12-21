// Same English text for each classifier. Keep raw logits for recalculation.
(() => {
  'use strict';
  const lab = document.getElementById('duo');
  const data = {"labels":["entailment","neutral","contradiction"],"models":[{"id":"Xenova/mobilebert-uncased-mnli","weight":"onnx/model_quantized.onnx","sha256":"1dc36bc1f41b1d1da9e8f28f69f8dc6fa316410b2cde057756ddfb7083a48021","tokenizerSHA256":"d241a60d5e8f04cc1b2b3e9ef7a4921b27bf526d9f6050ab90f9267a1f9e5c66","logits":[[3.972668170928955,-2.3998570442199707,-2.560102939605713],[-3.005136728286743,4.915530204772949,-3.8270504474639893],[-5.021605968475342,-3.1295464038848877,4.711123466491699],[4.3241729736328125,-1.7239465713500977,-3.309119701385498],[2.871673583984375,-1.9424571990966797,-1.827830195426941],[1.452666997909546,-1.2714403867721558,-1.503748893737793],[2.444585084915161,-1.8599170446395874,-1.5442129373550415],[4.462812423706055,-1.9152858257293701,-3.7624239921569824],[2.5061631202697754,-1.9063057899475098,-1.6622668504714966],[1.5626977682113647,-2.243300199508667,-1.242459774017334]]},{"id":"MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli","weight":"onnx/model_quantized.onnx","sha256":"2eb57451c9d94a868c3468182177ce75f20ca80cfa41f851af1d7e7e4dc57228","tokenizerSHA256":"7aa118770f066a74530d161c7d0b994d0629cc0ff3a0df213f184192773f960a","logits":[[5.664362907409668,-2.240783214569092,-3.537193775177002],[-3.047377347946167,4.774614334106445,-2.897015333175659],[-3.74403715133667,-2.7934720516204834,6.167918682098389],[4.436885833740234,-2.003077745437622,-2.4159467220306396],[-2.253006935119629,2.327162981033325,-0.16890749335289001],[4.516162872314453,-1.933531641960144,-2.5977702140808105],[-2.8623337745666504,1.58403742313385,1.4194904565811157],[4.443890571594238,-1.616913914680481,-2.896538019180298],[-2.352451801300049,2.235708475112915,-0.003177548060193658],[-2.962254285812378,1.7123719453811646,1.3723722696304321]],"revision":"b3546ea6b0346eb6f8d5d68b13c7dc6d0376b3d7"}],"examples":[{"premise":"The survey included 1,000 adults. In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"One thousand adults took part in the survey.","reference":0},{"premise":"The survey included 1,000 adults. In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"The survey included 1,000 American adults.","reference":1},{"premise":"The survey included 1,000 adults. In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"The survey included no adults.","reference":2},{"premise":"The survey included 1,000 adults. In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"65% of respondents said they had used a smartwatch.","reference":0},{"premise":"The survey included 1,000 adults. In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"65% of respondents currently use a smartwatch.","reference":1},{"premise":"The survey included 1,000 adults. In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"The survey included at least 500 adults.","reference":0},{"premise":"The survey included 1,000 adults. In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"65% of respondents said they currently use a smartwatch.","reference":1},{"premise":"In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"65% of respondents said they had used a smartwatch.","reference":0},{"premise":"In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"65% of respondents currently use a smartwatch.","reference":1},{"premise":"In this survey, 65% of respondents said they had used a smartwatch.","hypothesis":"65% of respondents said they currently use a smartwatch.","reference":1}],"runtime":"onnxruntime 1.32.0 CPU, intra_op_num_threads=1, tokenizers 1.0.0, single pair, no padding"};
  const names = ['MobileBERT', 'DeBERTa-v3-large'];
  const labels = ['支持', '信息不足', '矛盾'];
  const scenarios = [
    {full:3, single:7, focus:'said they had used', note:'保留了“受访者说”和“曾经用过”。原文能支持，两款模型都判对了。'},
    {full:6, single:9, focus:'currently use', note:'保留了 said they，只把过去改成现在。过去用过的人可能还在用，也可能早就不用了。'},
    {full:4, single:8, focus:'currently use', note:'这句把“说自己曾用过”改成了“现在使用”。报告里找不到现在的使用比例。'}
  ];
  const pct = x => (100*x).toFixed(2)+'%';
  const num = x => x.toFixed(5);
  const get = id => lab.querySelector('#duo-'+id);
  function calc(z){
    const weights = z.map(Math.exp);
    const total = weights.reduce((a,b)=>a+b,0);
    const scores = weights.map(w=>w/total);
    return {weights,total,scores,top:scores.indexOf(Math.max(...scores))};
  }
  function markText(el,text,focus){
    const [first,last] = text.split(focus);
    const marker = document.createElement('mark');
    marker.textContent = focus;
    el.replaceChildren(first,marker,last);
  }
  let variant=2, scope='full', gate=0.85;
  function render(){
    const choice=scenarios[variant];
    const index=choice[scope];
    const ex=data.examples[index];
    markText(get('p'),ex.premise,'said they had used');
    markText(get('h'),ex.hypothesis,choice.focus);
    get('reference').textContent='人工核对 · '+labels[ex.reference]+'。'+choice.note;
    const computation=[];
    const results=data.models.map((m,i)=>{
      const z=m.logits[index];
      const {weights,total,scores,top}=calc(z);
      const pass=scores[0]>gate;
      const correct=top===ex.reference;
      const gateText=pass?(ex.reference===0?'正确放行':'误放'):(ex.reference===0?'误拦':'正确拦下');
      const rows=scores.map((s,k)=>'<div class="duo-row'+(top===k?' leading':'')+'"><div><span>'+labels[k]+'</span><strong>'+pct(s)+'</strong></div><div class="duo-track"><i style="width:'+s*100+'%"></i></div></div>').join('');
      computation.push('<div><b>'+names[i]+'</b><div>① 原始分</div><samp>'+z.map(num).join('　')+'</samp><div>② 逐项取指数，再相加</div><samp>'+weights.map(num).join(' + ')+' ≈ '+num(total)+'</samp><div>③ 第一项除以合计</div><samp>'+num(weights[0])+' ÷ '+num(total)+' ≈ '+pct(scores[0])+'</samp></div>');
      return '<div class="duo-card"><div class="duo-name">'+names[i]+'</div><div class="duo-pad"><div class="duo-top">'+labels[top]+'</div><small>'+(correct?'分类正确':'分类错误')+'</small>'+rows+'<div class="duo-bottom"><span>支持分 '+(pass?'＞':'≤')+' '+pct(gate).replace('.00','')+'</span><strong>'+gateText+'</strong></div></div></div>';
    });
    get('cards').innerHTML=results.join('');
    get('math').innerHTML=computation.join('');
    const d=calc(data.models[1].logits[index]).scores;
    let msg=variant===0?'先看这句。两边的支持分都很高。再点“只改时间”，看高分会不会跟着移到信息不足那一栏。':
      variant===1?'右边给“信息不足” '+pct(d[1])+'，给“矛盾” '+pct(d[2])+'。两者比原来的改写更接近。判断要看哪一项最高，放行只看支持分。':
      '看右边。'+pct(d[1])+' 是“信息不足”的分数。程序拿去和门槛比的是第一行的 '+pct(d[0])+'。';
    if(gate===0.99&&variant!==0) msg+=' 提高门槛后，左边也拦下了这句，但它选的答案仍然是“支持”。';
    get('why').textContent=msg;
    lab.querySelectorAll('button[data-case]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.case===variant));
    lab.querySelectorAll('button[data-context]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.context===scope));
    lab.querySelectorAll('button[data-limit]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.limit===gate));
  }
  lab.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{variant=+b.dataset.case;render()});
  lab.querySelectorAll('[data-context]').forEach(b=>b.onclick=()=>{scope=b.dataset.context;render()});
  lab.querySelectorAll('[data-limit]').forEach(b=>b.onclick=()=>{gate=+b.dataset.limit;render()});
  get('restore').onclick=()=>{variant=2;scope='full';gate=0.85;render()};
  get('export').onclick=()=>{
    const pack={...data,models:data.models.map(m=>({...m,scores:m.logits.map(z=>calc(z).scores)}))};
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'}));
    link.download='lee-studio-mobilebert-deberta.json';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  render();

  const group=document.getElementById('batch-lab');
  if(group){
    const original=group.querySelector('#batch');
    const counts=group.querySelector('#counts');
    const tbody=group.querySelector('#deb-batch tbody');
    const summary=group.querySelector('#deb-counts');
    let selected=0, limit=0.85;
    function showBatch(){
      let missed=0, leaked=0, kept=0;
      tbody.innerHTML=['换个说法','加国籍','否认参与','保留自述','改成现在','至少 500'].map((title,i)=>{
        const truth=data.examples[i].reference;
        const score=calc(data.models[1].logits[i]).scores[0];
        const pass=score>limit;
        const error=pass!==(truth===0);
        if(pass){kept++;if(error)leaked++} else if(error)missed++;
        return '<tr'+(error?' class="flag"':'')+'><td>0'+(i+1)+' '+title+'</td><td>'+num(score)+'</td><td>'+labels[truth]+'</td><td>'+(pass?'保留':'拦下')+(error?' *':'')+'</td></tr>';
      }).join('');
      summary.textContent='门槛 '+limit.toFixed(2)+' · 留下 '+kept+' 条，误放 '+leaked+' 条，误拦 '+missed+' 条。';
      original.hidden=counts.hidden=selected===1;
      group.querySelector('#deb-batch').hidden=summary.hidden=selected===0;
      group.querySelectorAll('[data-batch-model]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.batchModel===selected));
    }
    group.querySelectorAll('[data-batch-model]').forEach(b=>b.onclick=()=>{selected=+b.dataset.batchModel;showBatch()});
    group.querySelectorAll('[data-threshold]').forEach(b=>b.addEventListener('click',()=>{limit=+b.dataset.threshold;showBatch()}));
    showBatch();
  }
})();

;(()=>{
 const el=id=>document.getElementById('train-'+id);
 const buttons=[el('all'),el('right')];
 const lines=['One thousand adults took part in the survey.','The survey included 1,000 <mark>American</mark> adults.','The survey included <mark>no adults</mark>.'];
 const names=['支持','中立','矛盾'];
 function render(mode){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
  el('results').innerHTML=lines.map((line,i)=>{
   const scores=mode?[[98,1,1],[2,97,1],[1,1,98]][i]:[95,3,2];
   const pass=scores[0]>85;
   const top=scores.indexOf(Math.max(...scores));
   return '<div class="train-card"><div lang="en">'+line+'</div><div class="train-points">'+scores.map((s,j)=>'<span class="'+(j===top?'train-top':'')+'">'+names[j]+' '+s+'%</span>').join('')+'</div><small>人工答案 · '+names[i]+'　'+(pass?(i?'误放':'正确放行'):'正确拦下')+'</small></div>';
  }).join('');
  el('summary').textContent=mode?'答对 3 / 3　第二、三句的支持分降了，判断反而准了。':'答对 1 / 3　三句全通过，多放进了两句。';
 }
 buttons.forEach((b,i)=>b.onclick=()=>render(i));
 render(0);
})();
