"use strict";
(function(){
 const d=document.querySelector(".disc");if(!d)return;
 const IDLE=360/14,TAU=.8,MAXV=1440;
 const reduz=matchMedia("(prefers-reduced-motion: reduce)");
 let ang=0,vel=reduz.matches?0:IDLE,drag=null,t0=performance.now();
 const norm=a=>{a%=360;return a<0?a+360:a};
 const alvo=()=>reduz.matches?0:IDLE;
 const centro=()=>{const r=d.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
 const angDe=e=>{const[cx,cy]=centro();return Math.atan2(e.clientY-cy,e.clientX-cx)*180/Math.PI};
 const volta=a=>a>180?a-360:a<-180?a+360:a;
 const aria=()=>d.setAttribute("aria-valuenow",String(Math.round(norm(ang))));

 d.style.animation="none";
 d.removeAttribute("aria-hidden");
 d.setAttribute("role","slider");d.setAttribute("tabindex","0");
 d.setAttribute("aria-label","Disco giratório: arraste com o mouse ou use as setas para girar");
 d.setAttribute("aria-valuemin","0");d.setAttribute("aria-valuemax","360");aria();

 d.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  d.setPointerCapture(e.pointerId);d.classList.add("girando");
  drag={id:e.pointerId,a:angDe(e),t:e.timeStamp};vel=0;e.preventDefault()});
 d.addEventListener("pointermove",e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const a=angDe(e),da=volta(a-drag.a),dt=Math.max(1,e.timeStamp-drag.t)/1000;
  ang+=da;vel=Math.max(-MAXV,Math.min(MAXV,vel*.4+da/dt*.6));drag.a=a;drag.t=e.timeStamp});
 const solta=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(e.timeStamp-drag.t>90)vel=0;
  drag=null;d.classList.remove("girando");aria()};
 d.addEventListener("pointerup",solta);d.addEventListener("pointercancel",solta);
 d.addEventListener("keydown",e=>{
  const k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!k)return;
  e.preventDefault();ang+=k*15;vel=Math.max(-MAXV,Math.min(MAXV,vel+k*240));aria()});

 (function quadro(now){
  const dt=Math.min(.1,(now-t0)/1000);t0=now;
  if(!drag){ang+=vel*dt;vel+=(alvo()-vel)*(1-Math.exp(-dt/TAU))}
  d.style.transform=`rotate(${ang.toFixed(2)}deg)`;
  requestAnimationFrame(quadro)})(t0);
})();
