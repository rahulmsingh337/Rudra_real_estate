/* Rudra Real Estate: one scroll-driven ride.
   hero -> the pieces come apart -> walk inside -> everything comes back together -> finale */
(function(){
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const conn=navigator.connection||{};
const lite=!!conn.saveData||/2g/.test(conn.effectiveType||'');
const mobile=innerWidth<768||lite;
const N={frames:mobile?33:66,bridges:mobile?27:54};
const url=(n,i)=>'assets/sequence/'+(mobile?'mobile/':'')+n+'/'+n+'-'+String(i+1).padStart(3,'0')+'.webp';
const mk=n=>Array.from({length:N[n]},()=>new Image());
const F=mk('frames'),B=mk('bridges');
const ok=im=>im&&im.complete&&im.naturalWidth>0;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
const wide=()=>innerWidth>767,fit=()=>!wide();

/* keyframe helper: [[t,value],...], eased between keys */
function kf(keys,t,lin){
  if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const a=keys[i-1],b=keys[i],x=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*(lin?x:ease(x))}
  return keys[keys.length-1][1];
}
const K={
  opA:[[0,1],[3,1],[3.6,0],[7.2,0],[7.8,1],[10,1]],
  opB:[[0,0],[3,0],[3.6,1],[7.2,1],[7.8,0],[10,0]],
  fA:[[0,1],[1,1],[3.2,.33],[7.6,.33],[9.2,1],[10,1]],       /* fraction of the building frames: assembled -> apart -> assembled */
  fB:[[0,0],[3.4,0],[7.4,1],[10,1]],                          /* interior walkthrough */
  z:[[0,1.2],[1,1.2],[3.2,1.35],[7.6,1.35],[9.2,1.2],[10,1.2]],
  cx:[[0,.7],[1,.7],[3.2,.5],[7.6,.5],[9.2,.7],[10,.7]],
  sc:[[0,1.7],[1,1.7],[3.2,2],[7.6,2],[9.2,1.7],[10,1.7]],
  cy:[[0,.88],[1,.88],[3.2,.42],[7.6,.42],[9.2,.88],[10,.88]]
};
const STAGES=['CONSULT','SHORTLIST','VISIT','PAPERWORK','KEYS'],STEP=[3.2,4.9,6.4,7.8];

/* canvas helpers */
const stage=document.getElementById('rstage'),ride=document.getElementById('ride'),cvA=document.getElementById('cvA'),cvB=document.getElementById('cvB');
function setup(c){
  const d=Math.min(devicePixelRatio||1,mobile?1.25:1.35),r=c.getBoundingClientRect();
  const w=c.offsetWidth||r.width,h=c.offsetHeight||r.height;
  c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return {x,w,h};
}
function near(arr,i){
  const a=clamp(i,0,arr.length-1);
  for(let d=0;d<arr.length;d++)for(const j of [a-d,a+d]){if(ok(arr[j]))return arr[j]}
  return null;
}
function paint(S,img,zoom,cxf,al){
  if(!img)return;
  const {x,w,h}=S,r=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom,iw=img.naturalWidth*r,ih=img.naturalHeight*r;
  const x0=Math.min(0,Math.max(w-iw,cxf*w-.48*iw));
  x.imageSmoothingQuality='high';x.globalAlpha=al==null?1:al;x.drawImage(img,x0,(h-ih)/2,iw,ih);x.globalAlpha=1;
}
const tmp=document.createElement('canvas');tmp.width=tmp.height=1;const tx=tmp.getContext('2d',{willReadFrequently:true});
function edge(img,top){
  const k=top?'_et':'_eb';if(img[k])return img[k];
  tx.clearRect(0,0,1,1);tx.drawImage(img,0,top?0:img.naturalHeight-4,img.naturalWidth,4,0,0,1,1);
  const d=tx.getImageData(0,0,1,1).data;return img[k]='rgb('+d[0]+','+d[1]+','+d[2]+')';
}
function paintFit(S,img,cy,al,sc){
  const {x,w,h}=S,r=w*sc/img.naturalWidth,iw=img.naturalWidth*r,ih=img.naturalHeight*r,y0=h*cy-ih/2;
  if(al==null){x.fillStyle=edge(img,true);x.fillRect(0,0,w,Math.max(0,y0)+1);x.fillStyle=edge(img,false);x.fillRect(0,y0+ih-1,w,h)}
  x.imageSmoothingQuality='high';x.globalAlpha=al==null?1:al;x.drawImage(img,w/2-.48*iw,y0,iw,ih);x.globalAlpha=1;
}
function layer(S,arr,f,v,cover){
  const i=Math.min(arr.length-1,Math.floor(f)),t=Math.round((f-i)*8)/8,b=near(arr,i);
  /* skip the redraw when nothing visible changed */
  const key=i+'|'+t+'|'+(b?b.src.length:0)+'|'+(ok(arr[i+1])?1:0)+'|'+(cover?0:v.z.toFixed(3)+v.cx.toFixed(3)+v.sc.toFixed(3)+v.cy.toFixed(3))+'|'+S.w+'x'+S.h;
  if(S.key===key)return;S.key=key;
  S.x.clearRect(0,0,S.w,S.h);
  if(cover){paint(S,b,1,.5);if(t>.02&&ok(arr[i+1]))paint(S,arr[i+1],1,.5,t);return}
  if(fit()){if(b)paintFit(S,b,v.cy,null,v.sc);if(t>.02&&ok(arr[i+1]))paintFit(S,arr[i+1],v.cy,t,v.sc)}
  else{paint(S,b,v.z,v.cx);if(t>.02&&ok(arr[i+1]))paint(S,arr[i+1],v.z,v.cx,t)}
}
/* where a point (u,v) of the assembled building lands on screen, in the finale view */
function geo(){
  const img=F[F.length-1];if(!ok(img)||!SA)return null;const {w,h}=SA;
  if(fit()){const r=w*1.7/img.naturalWidth,iw=img.naturalWidth*r,ih=img.naturalHeight*r;return {x0:w/2-.48*iw,y0:h*.88-ih/2,iw,ih,w}}
  const r=Math.max(w/img.naturalWidth,h/img.naturalHeight)*1.2,iw=img.naturalWidth*r,ih=img.naturalHeight*r;
  return {x0:Math.min(0,Math.max(w-iw,.7*w-.48*iw)),y0:(h-ih)/2,iw,ih,w};
}

/* rolling labels */
function roller(el){
  let cur=null;
  return (txt,dir)=>{
    if(!el||txt===cur)return;cur=txt;
    const n=document.createElement('span');n.textContent=txt;n.style.transform='translateY('+(dir>0?100:-100)+'%)';n.style.opacity='0';
    const old=el.querySelector('span:not(.out)');el.appendChild(n);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{n.style.transform='none';n.style.opacity='1'}));
    if(old){old.classList.add('out');old.style.transform='translateY('+(dir>0?-100:100)+'%)';old.style.opacity='0';setTimeout(()=>old.remove(),340)}
  };
}
const rollNum=roller(document.getElementById('ctNum')),rollLab=roller(document.getElementById('rlLab'));
const rail=stage.querySelector('.rl'),caps=[...stage.querySelectorAll('.cap-i')],tags=[...stage.querySelectorAll('.tg')];
const heroCopy=document.getElementById('heroCopy'),fin=document.getElementById('fin'),trace=document.getElementById('trace');
let stg=-1,SA,SB,cur=0,target=0,dirty=true,heroDone=false;

function render(t){
  const oA=kf(K.opA,t),oB=kf(K.opB,t);
  cvA.style.opacity=oA;cvB.style.opacity=oB;
  const v={z:kf(K.z,t),cx:kf(K.cx,t),sc:kf(K.sc,t),cy:kf(K.cy,t)};
  if(SA&&oA>.003)layer(SA,F,kf(K.fA,t,true)*(F.length-1),v,false);
  if(SB&&oB>.003)layer(SB,B,kf(K.fB,t,true)*(B.length-1),v,true);
  /* hero copy leaves, finale arrives */
  const hk=clamp((t-1)/.45);
  heroCopy.style.opacity=1-hk;heroCopy.style.filter=hk?'blur('+(8*hk)+'px)':'none';heroCopy.style.transform='translateY('+(-30*hk)+'px)';
  heroCopy.style.pointerEvents=hk>.5?'none':'auto';
  fin.classList.toggle('fin-on',t>=9.25);
  stage.classList.toggle('mid',t>=1.4&&t<9.25);
  /* stage counter, rail and captions */
  let i=0;while(i<STEP.length&&t>=STEP[i])i++;
  if(i!==stg){const dir=i>=stg?1:-1;stg=i;rollNum(String(i+1).padStart(2,'0'),dir);rollLab(STAGES[i],dir);caps.forEach((c,k)=>c.classList.toggle('on',k===i))}
  if(rail)rail.style.setProperty('--p',clamp(t/10).toFixed(4));
  /* tags and light trace pinned to the assembled building */
  const g=geo();
  if(g){
    tags.forEach(el=>{
      const tw=el.offsetWidth/2+g.w*.045;
      el.style.left=Math.min(g.w-tw,Math.max(tw,g.x0+ +el.dataset.u*g.iw))+'px';el.style.top=(g.y0+ +el.dataset.v*g.ih)+'px';
      el.classList.toggle('show',t>=+el.dataset.t);
    });
    const tk=clamp((t-9.6)/.4),x=Math.min(g.w*.93,g.x0+.70*g.iw),y1=g.y0+.36*g.ih,y2=g.y0+.72*g.ih;
    trace.style.left=x+'px';trace.style.top=y1+'px';trace.style.height=(y2-y1)+'px';
    trace.style.transform='scaleY('+ease(tk)+')';trace.style.opacity=Math.min(1,3*tk);
  }
}
function sizeAll(){SA=setup(cvA);SB=setup(cvB);dirty=true}
function readTarget(){
  const total=ride.offsetHeight-innerHeight;if(total<=0)return;
  const p=clamp(-ride.getBoundingClientRect().top/total);target=Math.min(10,p/.96*10);
}
sizeAll();readTarget();cur=target;
let lw=innerWidth,lh=innerHeight,rt;
addEventListener('resize',()=>{
  if(innerWidth===lw&&Math.abs(innerHeight-lh)<140)return;      /* ignore mobile URL-bar jitter */
  clearTimeout(rt);rt=setTimeout(()=>{lw=innerWidth;lh=innerHeight;sizeAll();readTarget();window.ScrollTrigger&&ScrollTrigger.refresh()},150);
});
addEventListener('scroll',readTarget,{passive:true});

/* loading: assembled hero frame first, then the rest in idle batches */
const heroImg=F[F.length-1];
heroImg.onload=()=>{dirty=true;if(!heroDone){heroDone=true;stage.classList.add('ready')}start()};
heroImg.src=url('frames',F.length-1);
let started=false;
function start(){
  if(started)return;started=true;
  if(reduce)return;                                  /* reduced motion: just the one still */
  const q=[];F.forEach((im,i)=>{if(im!==heroImg)q.push([im,'frames',i])});B.forEach((im,i)=>q.push([im,'bridges',i]));
  const idle=window.requestIdleCallback||(f=>setTimeout(f,60));
  (function pump(){
    for(let k=0;k<8&&q.length;k++){const [im,n,i]=q.shift();im.onload=()=>{dirty=true};im.src=url(n,i)}
    if(q.length)idle(pump,{timeout:250});
  })();
}
setTimeout(()=>{if(!heroDone){heroDone=true;stage.classList.add('ready')}start()},2000);

(function loop(){
  if(!document.hidden){
    if(reduce){if(dirty){dirty=false;render(0)}}
    else{
      const g=target-cur;
      if(Math.abs(g)>.0005){cur+=g*.085;if(Math.abs(target-cur)<.0005)cur=target;render(cur)}
      else if(dirty){render(cur)}
      dirty=false;
    }
  }
  requestAnimationFrame(loop);
})();

/* closing skyline rises when it scrolls into view */
const fc=document.getElementById('cta');
if(fc){
  if(reduce||!('IntersectionObserver' in window))fc.classList.add('in');
  else new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){fc.classList.add('in');o.disconnect()}},{threshold:.25}).observe(fc);
}

/* header + menu */
const hdr=document.getElementById('hdr'),menu=document.getElementById('menu'),panel=document.getElementById('panel');
const inertEls=[document.getElementById('main'),document.querySelector('footer')];
const onScroll=()=>hdr.classList.toggle('scrolled',scrollY>40);addEventListener('scroll',onScroll,{passive:true});onScroll();
function setMenu(o){
  panel.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');
  document.body.style.overflow=o?'hidden':'';inertEls.forEach(e=>e&&(e.inert=o));
  if(o){hdr.classList.remove('hide');const a=panel.querySelector('a');a&&setTimeout(()=>a.focus(),50)}
}
menu.addEventListener('click',()=>setMenu(!panel.classList.contains('open')));
panel.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open')){setMenu(false);menu.focus()}});

/* in-page links: jump to a section's real position, not through the ride */
if(window.gsap&&window.ScrollTrigger&&!reduce){
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize:true});
  gsap.fromTo('.h-in',{y:28,opacity:0},{y:0,opacity:1,duration:1,ease:'power3.out',stagger:.12,delay:.1});
  if(wide())gsap.from('.mod',{y:40,opacity:0,duration:.9,ease:'power3.out',stagger:.1,scrollTrigger:{trigger:'.mods',start:'top 80%'}});
  gsap.from('.val',{y:24,opacity:0,duration:.8,ease:'power3.out',stagger:.12,scrollTrigger:{trigger:'.vals',start:'top 85%'}});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>ScrollTrigger.refresh());
}else{root.classList.remove('js');fin.classList.add('fin-on')}
})();
