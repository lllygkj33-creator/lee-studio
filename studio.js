'use strict';
const $ = selector => document.querySelector(selector);
const paths = {
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  close:'M5 5l14 14M5 19 19 5',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
  star:'m12 2 3 6.6 7 1-5 5 1.2 7L12 18l-6.2 3.6 1.2-7-5-5 7-1Z',
  menu:'M2 5h20M2 12h20M2 19h20',list:'M3 5h3M9 5h12M3 12h3M9 12h12M3 19h3M9 19h12',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
};
function icon(name,fill=false){
  return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" fill="'+(fill?'currentColor':'none')+'"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const labels={consensus:'共识语义场',alignment:'语义对齐与筛选',holes:'结构洞',cases:'案例',papers:'论文解读',yg:'YG 门控方法解读'};
const key='lee-studio.stars', tree=$('#tree'), main=$('main'), search=$('#search');
const escapeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let docs=[],route,doc,section,grid=false,failed=false;
function stars(){
  try{return new Set(JSON.parse(localStorage.getItem(key)||'[]'));}
  catch{return new Set();}
}
function tool(id,label,image,active){
  return '<button id="'+id+'" title="'+label+'" aria-label="'+label+'" '+(active===undefined?'':'aria-pressed="'+active+'"')+'>'+icon(image,image==='star'&&active)+'</button>';
}
function row(d){
  return '<a class="row" href="#'+d.id+'">'+icon('file')+'<span>'+escapeText(d.title)+'</span><small>'+labels[d.section]+'　'+new Date(d.date).toLocaleDateString('zh-CN')+'</small></a>';
}
const emptyArt='<svg aria-hidden="true" viewBox="0 0 48 38" shape-rendering="crispEdges"><path fill="#2455ff" d="M6 10h12v2h3v2h19v18H6zM3 20h2v2H3zm34-17h2v3h3v2h-3v3h-2V8h-3V6h3zM12 3h2v2h-2zm31 13h2v2h-2z"/><path fill="#81baff" d="M9 32h31v2H9zM12 8h16v2h2v2h2v12H12zM4 6h2v2H4zm18-4h2v2h-2z"/><path fill="white" d="M14 10h13v4h4v8H14z"/><path fill="#81baff" d="M16 14h9v1H16zm0 3h12v1H16zM8 19h12v-2h20v14H8z"/><path fill="#2455ff" d="M6 20h15v-2h21v6h-1v5h-1v3H6z"/><path fill="white" d="M11 24h7v1h-7z"/></svg>';
function sectionDocs(id){
  return docs.filter(d=>d.section===id).sort((a,b)=>a.order-b.order);
}
function library(){
  const home=route==='home', fav=route==='favorites';
  const list=home?docs:fav?docs.filter(d=>d.star):sectionDocs(route);
  const heading=home?'最新发布':fav?'我的收藏':labels[route];
  main.innerHTML=(home?'<div class="hero"><canvas aria-hidden="true"></canvas><h1>Lee <span>Studio</span></h1><p>GEO 研究与实战</p></div>':'<h1>'+heading+'</h1>')+
    '<div class="line section"><h2>'+(home?heading:'文档 · '+list.length)+'</h2><div class="tools">'+tool('list','列表视图','list',!grid)+tool('grid','网格视图','grid',grid)+'</div></div><div id="entries"></div>';
  if(home)landscape.observe($('canvas'));
  if(route==='papers'){
    const guide=document.createElement('details');
    guide.className='reading-order';
    guide.innerHTML='<summary>建议阅读顺序</summary>';
    for(const [label,order] of [['P0 · 研究与判断',[3,4,1]],['P1 · 验证与写作',[2,5,6]]]){
      const line=document.createElement('div');
      const group=document.createElement('b');
      group.textContent=label;
      line.append(group);
      for(const index of order){
        const paper=list.find(x=>x.order===index);
        if(!paper)continue;
        const link=document.createElement('a');
        link.href='#'+paper.id;
        link.textContent=paper.title.split('：')[0];
        line.append(link);
      }
      guide.append(line);
    }
    $('main h1').after(guide);
  }
  function view(value){
    grid=value;
    $('#list').setAttribute('aria-pressed',!grid);
    $('#grid').setAttribute('aria-pressed',grid);
    $('#entries').className=list.length&&grid?'grid':'';
    $('#entries').innerHTML=list.length?list.map(row).join(''):'<div class="empty">'+emptyArt+(failed?'文章索引加载失败，请刷新重试':fav?'暂无收藏':'暂无文档')+'</div>';
  }
  $('#list').onclick=()=>view(false);
  $('#grid').onclick=()=>view(true);
  view(grid);
}
let frameObserver;
function jumpToPart(){
  const frame=$('.post-frame');
  if(!frame)return;
  const links=document.querySelectorAll('.toc a');
  const headings=frame.contentDocument?.querySelectorAll('h2,h3');
  links.forEach((link,index)=>{
    const active=link.hash===location.hash;
    link.classList.toggle('active',active);
    if(active&&headings?.[index]){
      const top=frame.getBoundingClientRect().top+headings[index].getBoundingClientRect().top;
      window.scrollBy(0,top-$('header').offsetHeight-22);
    }
  });
}
function reader(){
  const item=doc;
  main.innerHTML='<div class="reader"><article><a href="#'+section+'" class="current">'+labels[section]+'</a><h1>'+escapeText(item.title)+'</h1><div class="tools"><time>'+new Date(item.date).toLocaleDateString('zh-CN')+'</time>'+
    '<a class="standalone" target="_blank" rel="noopener noreferrer">独立打开 ↗</a>'+
    tool('star',item.star?'取消收藏':'收藏','star',item.star)+'</div></article></div>';
  $('.standalone').href=item.url;
  $('#star').onclick=event=>{
    const set=stars();
    if(item.star)set.delete(item.id);else set.add(item.id);
    try{localStorage.setItem(key,JSON.stringify([...set]));}
    catch{alert('请允许浏览器存储收藏标记。');return;}
    item.star=!item.star;
    const button=event.currentTarget;
    button.title=item.star?'取消收藏':'收藏';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',item.star);
    button.innerHTML=icon('star',item.star);
  };

  // Only load scripts when the reader opens a trusted, same-origin post.
  const frame=document.createElement('iframe');
  frame.className='post-frame';
  frame.title=item.title;
  frame.addEventListener('load',()=>{
    if(!frame.isConnected)return;
    frameObserver?.disconnect();
    $('.toc')?.remove();
    const page=frame.contentDocument;
    if(!page?.body)return;
    const headings=page.querySelectorAll('h2,h3');
    if(headings.length){
      const toc=document.createElement('aside');
      toc.className='toc';
      toc.innerHTML='<b data-icon="list">'+icon('list')+'本页目录</b>';
      headings.forEach((heading,index)=>{
        const link=document.createElement('a');
        link.href='#'+item.id+'/part-'+index;
        link.textContent=heading.textContent;
        if(heading.tagName==='H3')link.className='sub';
        link.onclick=()=>{if(link.hash===location.hash)jumpToPart();};
        toc.append(link);
      });
      $('.reader').append(toc);
    }
    function resize(){
      if(!frame.isConnected)return;
      const height=Math.ceil(page.documentElement.getBoundingClientRect().height);
      if(height>0)frame.style.height=Math.min(30000,height)+'px';
    }
    resize();
    frameObserver=new ResizeObserver(resize);
    frameObserver.observe(page.documentElement);
    jumpToPart();
  });
  frame.src=item.url;
  $('article').append(frame);
}
function menu(open){
  tree.classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
function renderDirectory(){
  const visible=Object.hasOwn(labels,section);
  tree.hidden=!visible;
  $('#menu').hidden=!visible;
  tree.replaceChildren();
  if(!visible)return;

  tree.setAttribute('aria-label',labels[section]+'文章目录');
  const articles=sectionDocs(section);
  tree.innerHTML='<div class="line">文章目录</div>';
  if(!articles.length){
    tree.insertAdjacentHTML('beforeend','<small>'+(failed?'目录加载失败':'暂无文章')+'</small>');
    return;
  }
  for(const item of articles){
    const link=document.createElement('a');
    link.href='#'+item.id;
    link.textContent=item.title;
    if(item===doc)link.setAttribute('aria-current','page');
    tree.append(link);
  }
}
function render(canRefresh=true){
  landscape.disconnect();
  menu(false);
  const [target,anchor]=location.hash.slice(1).split('/');
  if(doc&&(target===doc.id||(target==='yg'&&doc.id==='yg-gate'))){
    jumpToPart();
    if(!anchor)window.scrollTo(0,0);
    return;
  }
  frameObserver?.disconnect();
  route=target||'home';
  doc=route==='yg'?docs.find(d=>d.id==='yg-gate'):docs.find(d=>d.id===route);
  const missing=!doc&&!['home',...Object.keys(labels),'favorites','process'].includes(route);
  section=doc?.section||route;
  document.title=(doc?.title||labels[route]||(route==='favorites'?'我的收藏':'GEO 研究与实战'))+' · Lee Studio';
  document.querySelectorAll('nav a,.utilities a[href="#favorites"]').forEach(a=>{
    if(a.hash==='#'+section)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const activeTab=$('nav [aria-current]');
  if(activeTab&&activeTab.parentElement.scrollWidth>activeTab.parentElement.clientWidth){
    activeTab.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  renderDirectory();
  if(missing){
    // An open tab can have an older index than the article that linked here.
    if(canRefresh){
      document.title='正在查找文章 · Lee Studio';
      main.innerHTML='<div class="empty" role="status">正在更新文章目录…</div>';
      load(true);
    }else{
      const message=failed?'文章目录加载失败':'暂时没找到这篇文章';
      document.title=message+' · Lee Studio';
      main.innerHTML='<div class="empty" role="status">'+emptyArt+message+
        '<button id="retry-index">重新加载目录</button><a href="#home">返回首页</a></div>';
      $('#retry-index').onclick=()=>render();
    }
  }else if(route==='process'&&!doc){
    document.title='GEO 内容生产过程 · Lee Studio';
    showProduction(main,anchor);
  }else if(doc)reader();else library();
  window.scrollTo(0,0);
}
function results(){
  const term=$('#search input').value.trim().toLowerCase();
  const hits=docs.filter(d=>(d.title+' '+d.body).toLowerCase().includes(term));
  const processLink='GEO 内容生产过程 KTC 曲面屏 Excel 共识语义场 语义向量 Query SERP'.toLowerCase().includes(term)
    ? '<a class="row" href="#process">'+icon('file')+'<span>GEO 内容生产过程</span><small>交互演示</small></a>':'';
  $('#results').innerHTML=(processLink+hits.map(row).join(''))||'<p>'+(term?'未找到匹配的文档':'暂无文档')+'</p>';
}
$('#find').onclick=()=>{
  menu(false);
  $('#search input').value='';
  results();
  search.showModal();
  $('#search input').focus();
};
$('#search input').oninput=results;
$('#search input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results a')?.click();};
$('#menu').onclick=()=>menu(!tree.classList.contains('open'));
document.addEventListener('click',e=>{
  if(e.target.closest('[data-close]'))e.target.closest('dialog').close();
  if(e.target.closest('#results a'))search.close();
  if(!e.target.closest('#menu, #tree')||e.target.closest('#tree a'))menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!search.open){e.preventDefault();$('#find').click();}
});
let loading=false;
window.addEventListener('hashchange',()=>{if(!loading||docs.length)render();});
async function load(fresh=false){
  if(loading)return;
  loading=true;
  try{
    const response=await fetch(fresh?'articles.json?refresh='+Date.now():'articles.json',
      {cache:fresh?'no-store':'no-cache'});
    if(!response.ok)throw Error(response.status);
    const rows=await response.json();
    const saved=stars();
    docs=rows.map(item=>{
      const url=new URL(item.url,location.href);
      if(url.origin!==location.origin||!/^https?:$/.test(url.protocol))return null;
      const id=encodeURIComponent(item.id);
      return {...item,id,url:url.href,body:item.body||'',star:saved.has(id),
        section:Object.hasOwn(labels,item.section)?item.section:'consensus'};
    }).filter(Boolean).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)||a.order-b.order);
    failed=false;
  }catch{failed=true;}
  loading=false;
  render(!fresh);
  if(search.open)results();
}
load();
