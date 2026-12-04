"use strict";
const ALL=QUESTION_BANK;let Q=ALL.slice(),qi=0,runRight=0;
const MODES=[{l:`Quiz completo (${ALL.length})`,f:()=>ALL,n:ALL.length},{l:"Sorteio de 10",f:()=>ALL,n:10},...[...new Set(ALL.map(q=>q.s))].map(s=>({l:s,f:()=>ALL.filter(q=>q.s===s),n:99}))];
let mode=0;const chips=$("qchips");
MODES.forEach((m,i)=>{const b=document.createElement("button");b.className="ghost";b.textContent=m.l;b.onclick=()=>{mode=i;startQuiz()};chips.appendChild(b)});
function startQuiz(){const m=MODES[mode];Q=m.f().map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,m.n);
 chips.querySelectorAll("button").forEach((b,i)=>b.setAttribute("aria-pressed",i===mode));qi=0;runRight=0;showQ()}
startQuiz();
function showQ(){const box=$("quiz");if(qi>=Q.length){box.innerHTML=`<h3>Resultado do quiz</h3><p style="font-size:28px;margin:6px 0">${Math.round(100*runRight/Q.length)}% de acerto</p><p>${runRight} de ${Q.length} perguntas · ${State.score} pontos acumulados.</p>`;const b=document.createElement("button");b.textContent="Refazer";b.onclick=startQuiz;box.appendChild(b);return}
 const q=Q[qi];box.innerHTML=`<div class="tag">Questão ${qi+1}/${Q.length} · nível ${q.d}</div><h3 style="font-size:18px;margin:6px 0">${q.t}</h3>`;
 q.o.forEach((o,i)=>{const b=document.createElement("button");b.className="opt";b.textContent=o;b.onclick=()=>answer(i,box);box.appendChild(b)})}
function answer(i,box){const q=Q[qi],ok=i===q.a;State.total++;if(ok){runRight++;State.right++;State.score+=SonoraLogic.pointsFor(q.d)}State.history.push({q:qi,ok});save();render();
 [...box.querySelectorAll(".opt")].forEach((b,j)=>{b.disabled=true;if(j===q.a)b.classList.add("ok");else if(j===i)b.classList.add("no")});
 const p=document.createElement("p");p.className="msg";p.textContent=(ok?"Correto! ":"Não foi dessa vez. ")+q.e;box.appendChild(p);
 const n=document.createElement("button");n.textContent="Próxima";n.onclick=()=>{qi++;showQ()};box.appendChild(n)}
showQ();
let ans=null;
async function playCh(){try{await Audio.resume();const lo=300+Math.random()*500,hi=lo*(1.1+Math.random()*.6),A=Math.random()<.5;ans=A?"A":"B";Audio.tone(A?hi:lo,.6);setTimeout(()=>Audio.tone(A?lo:hi,.6),800);$("chm").textContent=""}catch(e){$("chm").textContent="Erro de áudio."}}
$("chP").onclick=playCh;
["A","B"].forEach(k=>$("ch"+k).onclick=()=>{if(!ans){$("chm").textContent="Clique em “Ouvir de novo” para começar.";return}const ok=k===ans;State.total++;if(ok){State.right++;State.score+=5}save();render();$("chm").textContent=ok?"Correto! +5 pontos.":"Era o Tom "+ans+".";ans=null});
