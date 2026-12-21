// Each cell is a square pixel. All shades are blue ink on white.
function paint(canvas) {
  const mobile = canvas.clientWidth < 520;
  const size = canvas.clientWidth > 1080 ? 4 : mobile ? 2 : 3;
  const w = canvas.width = Math.round(canvas.clientWidth / size);
  const h = canvas.height = Math.round(canvas.clientHeight / size);
  const c = canvas.getContext('2d');
  let seed = 1269;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const start = mobile ? 0 : .25;
  const X = x => Math.round(w * (start + (1-start)*x));
  const H = mobile ? h*.62 : h;
  const Y = y => Math.round(h - H*(1-y));
  const ink = '#2455ff', light = '#81baff';
  function rect(x,y,width,height,color=ink,alpha=1) {
    c.globalAlpha=alpha;
    c.fillStyle=color;
    c.fillRect(x,y,width,height);
  }
  // Sparse square clouds and a flock above the ridgeline.
  for(const [x,y,r] of [[.33,.31,17],[.79,.08,25],[.97,.18,14],[.18,.47,13]]) {
    for(let i=0;i<r*3;i++){
      const dx=(rand()*2-1)*r;
      rect(X(x)+Math.round(dx),Y(y)-Math.floor(rand()*(r-Math.abs(dx))*.32),1+Math.floor(rand()*4),1,light,rand()*.46);
    }
  }
  for(const [x,y] of [[.50,.17],[.55,.125],[.58,.20]]) {
    rect(X(x)-2,Y(y),2,1);rect(X(x),Y(y)+1,1,1);rect(X(x)+1,Y(y),2,1);
  }
  function ridge(points,tone,opacity,roughness,snow=false) {
    let noise=0,idx=1;
    for(let x=X(0);x<w;x++){
      while(idx<points.length-1 && x>X(points[idx][0])) idx++;
      const [a,u]=points[idx-1], [b,v]=points[idx];
      const f=(x-X(a))/Math.max(1,X(b)-X(a));
      noise=noise*.79+(rand()-.5)*roughness;
      const top=Y(u+(v-u)*f)+Math.round(noise);
      const shade=v<u ? .67 : 1;
      for(let y=top;y<Y(.84);y++) {
        const depth=(y-top)/H;
        const snowline=.04+.06*Math.sin(x*.3)+.03*Math.sin(x*.8)+rand()*.07;
        const cut=snow && v<u && depth<snowline;
        const t=opacity*shade*(.72+rand()*.45);
        if(rand()<.22 || cut) rect(x,y,1,1,'white',cut?.95:.5);
        else rect(x,y,1,1,tone,t);
      }
    }
  }
  ridge([[0,.82],[.28,.5],[.34,.56],[.49,.33],[.65,.52],[.85,.3],[1,.49]],light,.59,3);
  ridge([[0,.81],[.38,.68],[.48,.55],[.53,.57],[.68,.23],[.76,.39],[.8,.36],[.91,.57],[1,.6]],ink,.85,3.5,true);
  ridge([[0,.84],[.28,.59],[.4,.64],[.57,.79],[.7,.74],[.92,.5],[1,.42]],light,.97,2);
  const lake=Y(.84);
  for(let y=lake;y<h;y++){
    for(let i=0;i<w/6;i++)rect(Math.floor(rand()*w),y,Math.floor(rand()*12),1,rand()<.2?ink:light,rand()*.32);
  }
  function pine(x,y,n,alpha){
    rect(x,y-n,1,n,ink,alpha);
    for(let j=1;j<n-1;j++){
      const span=Math.floor(j*.19*(.58+(j%4)*.16));
      rect(x-span,y-n+j,span*2+1,1,ink,alpha);
    }
  }
  for(let x=X(0);x<w;x++){
    const t=(x-X(0))/(w-X(0));
    const height=Math.max(0,(.44-t)*.37,(t-.63)*.78);
    if(!height) continue;
    const y=lake-Math.round(height*H+rand()*2);
    const end=lake+Math.round(height*H*.5);
    rect(x,y,1,end-y,ink,.93);
    if(rand()<.52)pine(x,y+2,Math.round((.02+height*rand())*H),.98);
    if(rand()<.75)rect(x,end+Math.floor(rand()*5),Math.ceil(rand()*7),1,ink,.7);
  }
  for(const [x,y,n] of [[.9,.79,.33],[.94,.77,.46],[.99,.76,.56],[.84,.81,.25]])pine(X(x),Y(y),Math.round(H*n),1);
  // Disperse the illustration into individual pixels near the title.
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const limit=mobile ? .06 : .5-.19*y/h;
    const fade=Math.min(1,Math.max(0,(limit-x/w)*7+.5));
    if(rand()<fade)c.clearRect(x,y,1,1);
    if(x/w>limit-.13 && x/w<limit+.15 && y>Y(.4) && rand()<.08)rect(x,y,1,1,light,rand());
  }
}
const landscape = new ResizeObserver(entries=>entries.forEach(entry=>paint(entry.target)));
