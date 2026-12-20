/* Cursor ring, mouse parallax, magnetic buttons, rotating headline word, progress bar */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!window.gsap||reduce)return;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches,q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
/* progress bar */
const sp=q('#sp'),setSp=()=>{const m=document.documentElement.scrollHeight-innerHeight;sp.style.transform='scaleX('+(m>0?scrollY/m:0)+')'};
addEventListener('scroll',setSp,{passive:true});setSp();
/* rotating hero word */
const rw=q('.rw');
if(rw){
  const words=['property','home','plot','office','investment','rental'];let wi=0;
  const swap=()=>{
    gsap.timeline({onComplete:()=>gsap.delayedCall(2.2,swap)})
      .to(rw,{yPercent:-105,duration:.55,ease:'power3.in'})
      .add(()=>{wi=(wi+1)%words.length;rw.textContent=words[wi]})
      .fromTo(rw,{yPercent:105},{yPercent:0,duration:.7,ease:'power3.out'});
  };
  gsap.delayedCall(4.2,swap);
}
if(!fine)return;
const ring=document.createElement('div');ring.className='cur-r';document.body.appendChild(ring);
const rx=gsap.quickTo(ring,'x',{duration:.45,ease:'power3'}),ry=gsap.quickTo(ring,'y',{duration:.45,ease:'power3'});
gsap.set('.rpar',{scale:1.06});
const cx=gsap.quickTo('.rpar','x',{duration:1.2,ease:'power3'}),cy=gsap.quickTo('.rpar','y',{duration:1.2,ease:'power3'});
const hx=gsap.quickTo('.secs','x',{duration:1,ease:'power3'}),hy=gsap.quickTo('.secs','y',{duration:1,ease:'power3'});
const glow=document.createElement('div');glow.className='glow';q('#rstage').appendChild(glow);
const gx=gsap.quickTo(glow,'x',{duration:.6,ease:'power3'}),gy=gsap.quickTo(glow,'y',{duration:.6,ease:'power3'});
let shown=false;
addEventListener('mousemove',e=>{
  if(!shown){shown=true;gsap.to(ring,{opacity:1,duration:.3})}
  rx(e.clientX);ry(e.clientY);
  const nx=e.clientX/innerWidth-.5,ny=e.clientY/innerHeight-.5;
  cx(-nx*34);cy(-ny*24);hx(nx*10);hy(ny*8);gx(e.clientX);gy(e.clientY);
});
document.addEventListener('mouseleave',()=>gsap.to(ring,{opacity:0,duration:.2}));
document.addEventListener('mouseenter',()=>shown&&gsap.to(ring,{opacity:1,duration:.2}));
document.addEventListener('mouseover',e=>ring.classList.toggle('act',!!e.target.closest('a,button,.btn')));
qa('.btn,.book,.round,.explore').forEach(b=>{
  const x=gsap.quickTo(b,'x',{duration:.5,ease:'elastic.out(1,.6)'}),y=gsap.quickTo(b,'y',{duration:.5,ease:'elastic.out(1,.6)'});
  b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.25);y((e.clientY-r.top-r.height/2)*.35)});
  b.addEventListener('mouseleave',()=>{x(0);y(0)});
});
})();
