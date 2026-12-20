/* Rudra Real Estate: the whole site is one scroll-driven ride.
   home -> about -> buying -> selling -> rentals -> investment -> why choose us -> contact */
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
function kf(keys,t,lin){
  if(t<=keys[0][0])return keys[0][1];
  for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const a=keys[i-1],b=keys[i],x=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*(lin?x:ease(x))}
  return keys[keys.length-1][1];
}
/* timeline (0 to 10): the building frames play assembled -> apart -> assembled, the interior frames play in between */
const K={
  opA:[[0,1],[3,1],[3.6,0],[7.6,0],[8.1,1],[10,1]],
  opB:[[0,0],[3,0],[3.6,1],[7.6,1],[8.1,0],[10,0]],
  fA:[[0,1],[1.2,1],[3.2,.33],[7.9,.33],[9.2,1],[10,1]],
  fB:[[0,0],[3.4,.05],[7.5,.85],[10,.85]],
  z:[[0,1.2],[1.2,1.2],[3.2,1.35],[7.9,1.35],[9.2,1.2],[10,1.2]],
  cx:[[0,.7],[1.2,.7],[3.2,.62],[7.9,.62],[9.2,.7],[10,.7]],
  sc:[[0,1.7],[1.2,1.7],[3.2,2],[7.9,2],[9.2,1.7],[10,1.7]],
  cy:[[0,.88],[1.2,.88],[3.2,.42],[7.9,.42],[9.2,.88],[10,.88]]
};
const SEC=[
  {t:0,rail:'HOME',sm:'HOME',resi:'RUDRA REAL ESTATE'},
  {t:1.2,rail:'ABOUT',sm:'ABOUT US',resi:'ABOUT US'},
  {t:3.2,rail:'BUYING',sm:'SERVICES',resi:'PROPERTY BUYING'},
  {t:4.5,rail:'SELLING',sm:'SERVICES',resi:'PROPERTY SELLING'},
  {t:5.7,rail:'RENTALS',sm:'SERVICES',resi:'RENTAL SERVICES'},
  {t:6.9,rail:'INVEST',sm:'SERVICES',resi:'INVESTMENT CONSULTING'},
  {t:7.9,rail:'WHY US',sm:'WHY CHOOSE US',resi:'WHY CHOOSE US'},
  {t:9.25,rail:'CONTACT',sm:'CONTACT',resi:'GET IN TOUCH'}
];
const DEF_STATS=[{value:'10+',label:'YEARS IN BUSINESS'},{value:'500+',label:'DEALS CLOSED'},{value:'98%',label:'CLIENT SATISFACTION'},{value:'50+',label:'EXPERT AGENTS'}];
const STATS=((window.SITE&&Array.isArray(SITE.stats)&&SITE.stats.length)?SITE.stats:DEF_STATS).map(s=>({value:s.value,label:String(s.label).toUpperCase()}));

const stage=document.getElementById('rstage'),ride=document.getElementById('ride'),cvA=document.getElementById('cvA'),cvB=document.getElementById('cvB');
function setup(c){
  const d=Math.min(devicePixelRatio||1,mobile?1.25:1.35),w=c.offsetWidth||innerWidth,h=c.offsetHeight||innerHeight;
  c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return {x,w,h};
}
function near(arr,i){const a=clamp(i,0,arr.length-1);for(let d=0;d<arr.length;d++)for(const j of [a-d,a+d]){if(ok(arr[j]))return arr[j]}return null}
function paint(S,img,zoom,cxf,al){
  if(!img)return;const {x,w,h}=S,r=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom,iw=img.naturalWidth*r,ih=img.naturalHeight*r;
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
  const key=i+'|'+t+'|'+(b?b.src.length:0)+'|'+(ok(arr[i+1])?1:0)+'|'+(cover?0:v.z.toFixed(3)+v.cx.toFixed(3)+v.sc.toFixed(3)+v.cy.toFixed(3))+'|'+S.w+'x'+S.h;
  if(S.key===key)return;S.key=key;
  S.x.clearRect(0,0,S.w,S.h);
  if(cover){paint(S,b,1,.5);if(t>.02&&ok(arr[i+1]))paint(S,arr[i+1],1,.5,t);return}
  if(fit()){if(b)paintFit(S,b,v.cy,null,v.sc);if(t>.02&&ok(arr[i+1]))paintFit(S,arr[i+1],v.cy,t,v.sc)}
  else{paint(S,b,v.z,v.cx);if(t>.02&&ok(arr[i+1]))paint(S,arr[i+1],v.z,v.cx,t)}
}
function geo(){
  const img=F[F.length-1];if(!ok(img)||!SA)return null;const {w,h}=SA;
  if(fit()){const r=w*1.7/img.naturalWidth,iw=img.naturalWidth*r,ih=img.naturalHeight*r;return {x0:w/2-.48*iw,y0:h*.88-ih/2,iw,ih,w}}
  const r=Math.max(w/img.naturalWidth,h/img.naturalHeight)*1.2,iw=img.naturalWidth*r,ih=img.naturalHeight*r;
  return {x0:Math.min(0,Math.max(w-iw,.7*w-.48*iw)),y0:(h-ih)/2,iw,ih,w};
}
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
const $=id=>document.getElementById(id);
const rollNum=roller($('ctNum')),rollSm=roller($('ctSm')),rollLab=roller($('rlLab'));
const rail=stage.querySelector('.rl'),secs=[...stage.querySelectorAll('.cap-sec')],tags=[...stage.querySelectorAll('.tg')];
const dashes=[...stage.querySelectorAll('#dashes i')],resi=$('resi'),statEl=$('stat'),statV=$('statV'),statL=$('statL');
const heroCopy=$('heroCopy'),fin=$('fin'),trace=$('trace'),explore=$('explore'),navLinks=[...stage.querySelectorAll('.links a')];
let cur=0,target=0,dirty=true,heroDone=false,sIdx=-1,SA,SB;

function render(t){
  const oA=kf(K.opA,t),oB=kf(K.opB,t);
  cvA.style.opacity=oA;cvB.style.opacity=oB;
  const v={z:kf(K.z,t),cx:kf(K.cx,t),sc:kf(K.sc,t),cy:kf(K.cy,t)};
  if(SA&&oA>.003)layer(SA,F,kf(K.fA,t,true)*(F.length-1),v,false);
  if(SB&&oB>.003)layer(SB,B,kf(K.fB,t,true)*(B.length-1),v,true);
  const hk=clamp((t-1)/.45);
  heroCopy.style.opacity=1-hk;heroCopy.style.filter=hk?'blur('+(8*hk)+'px)':'none';heroCopy.style.transform='translateY('+(-30*hk)+'px)';
  heroCopy.style.pointerEvents=hk>.5?'none':'auto';heroCopy.style.visibility=hk>=1?'hidden':'visible';
  explore.style.opacity=1-hk;explore.style.pointerEvents=hk>.5?'none':'auto';
  let i=0;while(i+1<SEC.length&&t>=SEC[i+1].t)i++;
  if(i!==sIdx){
    const dir=i>=sIdx?1:-1;sIdx=i;
    rollNum(String(i+1).padStart(2,'0'),dir);rollSm(SEC[i].sm,dir);rollLab(SEC[i].rail,dir);
    secs.forEach(s=>s.classList.toggle('on',+s.dataset.s===i));
    fin.classList.toggle('fin-on',i===7);
    dashes.forEach((d,k)=>d.classList.toggle('on',k===i));
    resi.textContent=SEC[i].resi;
    const st=i>=1&&i<=4?STATS[i-1]:null;
    if(st){statV.textContent=st.value;statL.textContent=st.label}
    statEl.classList.toggle('show',!!st);
    navLinks.forEach(a=>a.classList.toggle('on',(+a.dataset.nav===i)||(a.dataset.nav==='2'&&i>=2&&i<=5)));
  }
  stage.classList.toggle('mid',t>=1.4&&t<9.25);stage.classList.toggle('ctv',t>=1.4&&t<9.25);
  if(rail)rail.style.setProperty('--p',clamp(t/10).toFixed(4));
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
function sizeAll(){SA=setup(cvA);SB=setup(cvB);SA.key=SB.key=null;dirty=true}
function readTarget(){const total=ride.offsetHeight-innerHeight;if(total<=0)return;target=Math.min(10,clamp(-ride.getBoundingClientRect().top/total)/.96*10)}
/* fly to a point on the timeline: the playhead glides through every scene on the way */
function goTo(t){
  const total=ride.offsetHeight-innerHeight,y=ride.offsetTop+total*.96*t/10;
  scrollTo({top:y,behavior:reduce?'auto':'smooth'});
}
sizeAll();readTarget();cur=target;
let lw=innerWidth,lh=innerHeight,rt;
addEventListener('resize',()=>{
  if(innerWidth===lw&&Math.abs(innerHeight-lh)<140)return;
  clearTimeout(rt);rt=setTimeout(()=>{lw=innerWidth;lh=innerHeight;sizeAll();readTarget()},150);
});
addEventListener('scroll',readTarget,{passive:true});

const heroImg=F[F.length-1];
heroImg.onload=()=>{dirty=true;if(!heroDone){heroDone=true;stage.classList.add('ready')}start()};
heroImg.src=url('frames',F.length-1);
let started=false;
function start(){
  if(started)return;started=true;
  if(reduce)return;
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

/* menu + links that fly to a stop */
const menu=$('menu'),panel=$('panel');
function setMenu(o){
  panel.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');
  document.body.style.overflow=o?'hidden':'';
  if(o){const a=panel.querySelector('a');a&&setTimeout(()=>a.focus(),50)}
}
menu.addEventListener('click',()=>setMenu(!panel.classList.contains('open')));
addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open')){setMenu(false);menu.focus()}});
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-t]');if(!a)return;
  e.preventDefault();setMenu(false);goTo(+a.dataset.t);
});
panel.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
window.RIDE={goTo};
if(!(window.gsap&&!reduce)){root.classList.remove('js');fin.classList.add('fin-on')}
})();
