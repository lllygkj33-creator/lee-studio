'use strict';
const $ = selector => document.querySelector(selector);
const paths = {
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  plus:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19 19 5',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6',
  star:'m12 2 3 6.6 7 1-5 5 1.2 7L12 18l-6.2 3.6 1.2-7-5-5 7-1Z',
  edit:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',
  menu:'M2 5h20M2 12h20M2 19h20',list:'M3 5h3M9 5h12M3 12h3M9 12h12M3 19h3M9 19h12',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
};
function icon(name,fill=false){
  return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" fill="'+(fill?'currentColor':'none')+'"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const labels={consensus:'共识语义场',holes:'结构洞',evidence:'多源证据交叉',cases:'案例'};
const repo='https://github.com/lllygkj33-creator/lee-studio';
const key='lee-studio.stars', tree=$('#tree'), main=$('main'), editor=$('#editor'), search=$('#search'), form=$('form');
const escapeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let docs=[],route,doc,section,grid=false,failed=false;
function stars(){
  try{return new Set(JSON.parse(localStorage.getItem(key)||'[]'));}
  catch{return new Set();}
}
function tool(id,label,image,active){
  return '<button id="'+id+'" title="'+label+'" aria-label="'+label+'" '+(active===undefined?'':'aria-pressed="'+active+'"')+'>'+icon(image,image==='star'&&active)+'</button>';
}
function createButton(){
  return '<button class="primary" data-new="">'+icon('plus')+'新建文档</button>';
}
function row(d){
  return '<a class="row" href="#'+d.id+'">'+icon('file')+'<span>'+escapeText(d.title)+'</span><small>'+labels[d.section]+'　'+new Date(d.date).toLocaleDateString('zh-CN')+'</small></a>';
}
const emptyArt='<svg aria-hidden="true" viewBox="0 0 48 38" shape-rendering="crispEdges"><path fill="#2455ff" d="M6 10h12v2h3v2h19v18H6zM3 20h2v2H3zm34-17h2v3h3v2h-3v3h-2V8h-3V6h3zM12 3h2v2h-2zm31 13h2v2h-2z"/><path fill="#81baff" d="M9 32h31v2H9zM12 8h16v2h2v2h2v12H12zM4 6h2v2H4zm18-4h2v2h-2z"/><path fill="white" d="M14 10h13v4h4v8H14z"/><path fill="#81baff" d="M16 14h9v1H16zm0 3h12v1H16zM8 19h12v-2h20v14H8z"/><path fill="#2455ff" d="M6 20h15v-2h21v6h-1v5h-1v3H6z"/><path fill="white" d="M11 24h7v1h-7z"/></svg>';
function library(){
  const home=route==='home', fav=route==='favorites';
  const list=docs.filter(d=>home||(fav?d.star:d.section===route));
  const heading=home?'最新发布':fav?'我的收藏':labels[route];
  main.innerHTML=(home?'<div class="hero"><canvas aria-hidden="true"></canvas><h1>Lee <span>Studio</span></h1><p>GEO 研究与实战</p>'+createButton()+'</div>':'<div class="line"><h1>'+heading+'</h1>'+createButton()+'</div>')+
    '<div class="line section"><h2>'+(home?heading:'文档 · '+list.length)+'</h2><div class="tools">'+tool('list','列表视图','list',!grid)+tool('grid','网格视图','grid',grid)+'</div></div><div id="entries"></div>';
  if(home)landscape.observe($('canvas'));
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
function reader(){
  let toc='',i=0;
  const body=document.createElement('div');
  body.className='prose';
  body.innerHTML=doc.html;
  body.querySelectorAll('h2,h3').forEach(h=>{
    h.id='part-'+i++;
    toc+='<a class="'+(h.tagName==='H3'?'sub':'')+'" href="#'+doc.id+'/'+h.id+'">'+escapeText(h.textContent)+'</a>';
  });
  main.innerHTML='<div class="reader"><article><a href="#'+section+'" class="current">'+labels[section]+'</a><h1>'+escapeText(doc.title)+'</h1><div class="tools"><time>'+new Date(doc.date).toLocaleDateString('zh-CN')+'</time>'+
    tool('star',doc.star?'取消收藏':'收藏','star',doc.star)+tool('edit','在 GitHub 编辑','edit')+
    '</div></article>'+(toc?'<aside class="toc"><b data-icon="list">'+icon('list')+'本页目录</b>'+toc+'</aside>':'')+'</div>';
  $('article').append(body);
  $('#star').onclick=()=>{
    const set=stars();
    if(doc.star)set.delete(doc.id);else set.add(doc.id);
    try{localStorage.setItem(key,JSON.stringify([...set]));}
    catch{alert('请允许浏览器存储收藏标记。');return;}
    doc.star=!doc.star;
    render(false);
  };
  $('#edit').onclick=()=>window.open(repo+'/edit/main/'+doc.path,'_blank','noopener');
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
  const articles=docs.filter(item=>item.section===section);
  tree.innerHTML='<div class="line">文章目录<button title="新建文档" aria-label="新建文档" data-new="'+section+'">'+icon('plus')+'</button></div>';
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
function render(scroll=true){
  landscape.disconnect();
  menu(false);
  const [target,anchor]=location.hash.slice(1).split('/');
  route=target||'home';
  doc=docs.find(d=>d.id===route);
  if(!doc&&!['home',...Object.keys(labels),'favorites'].includes(route))route='home';
  section=doc?.section||route;
  document.title=(doc?.title||labels[route]||(route==='favorites'?'我的收藏':'GEO 研究与实战'))+' · Lee Studio';
  document.querySelectorAll('nav a,.utilities a[href="#favorites"]').forEach(a=>{
    if(a.hash==='#'+section)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  renderDirectory();
  if(doc)reader();else library();
  if(scroll){
    const heading=doc&&anchor?.match(/^part-\d+$/)&&document.getElementById(anchor);
    if(heading)heading.scrollIntoView();else window.scrollTo(0,0);
    document.querySelectorAll('.toc a').forEach(a=>a.classList.toggle('active',a.hash===location.hash));
  }
}
function edit(category){
  form.reset();
  form.elements.section.value=category||(labels[section]?section:'consensus');
  editor.showModal();
  form.elements.headline.focus();
}
form.onsubmit=e=>{
  e.preventDefault();
  const f=form.elements;
  const title=f.headline.value.trim();
  if(!title){f.headline.focus();return;}
  const now=new Date();
  const date=now.toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'});
  const category=f.section.value;
  const filename='_posts/'+date+'-'+category+'-'+now.getTime()+'.md';
  const value='---\ntitle: '+JSON.stringify(title)+'\nsection: '+category+'\ndate: '+now.toISOString()+'\n---\n\n';
  window.open(repo+'/new/main?'+new URLSearchParams({filename,value}),'_blank','noopener');
  editor.close();
};
function results(){
  const term=$('#search input').value.trim().toLowerCase();
  const hits=docs.filter(d=>(d.title+' '+d.body).toLowerCase().includes(term));
  $('#results').innerHTML=hits.map(row).join('')||'<p>'+(term?'未找到匹配的文档':'暂无文档')+'</p>';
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
  const add=e.target.closest('[data-new]');
  if(add){e.preventDefault();menu(false);edit(add.dataset.new);}
  if(e.target.closest('[data-close]'))e.target.closest('dialog').close();
  if(e.target.closest('#results a'))search.close();
  if(!e.target.closest('#menu, #tree')||e.target.closest('#tree a'))menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')menu(false);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!editor.open){e.preventDefault();$('#find').click();}
});
window.addEventListener('hashchange',()=>render());
async function load(){
  try{
    const response=await fetch('articles.json');
    if(!response.ok)throw Error(response.status);
    const rows=await response.json();
    const saved=stars();
    docs=rows.map(item=>{
      const content=new DOMParser().parseFromString(item.html,'text/html');
      return {...item,id:encodeURIComponent(item.id),body:content.body.textContent,
        star:saved.has(encodeURIComponent(item.id)),section:Object.hasOwn(labels,item.section)?item.section:'consensus'};
    });
  }catch{failed=true;}
  render();
  if(search.open)results();
}
load();
