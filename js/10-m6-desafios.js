"use strict";
const rnd=(a,b)=>a+Math.random()*(b-a),WAVES=["sine","square","triangle","sawtooth"],WN=["Senoidal","Quadrada","Triangular","Dente de serra"];
const CH={
 agudo:{n:"Grave ou agudo",p:"Qual dos dois tons é mais agudo?",o:["Tom A","Tom B"],pts:5,make(){const lo=rnd(300,800),hi=lo*rnd(1.1,1.7),A=Math.random()<.5;return{ok:A?0:1,play(){Audio.tone(A?hi:lo,.6);setTimeout(()=>Audio.tone(A?lo:hi,.6),800)}}}},
 volume:{n:"Intensidade",p:"Qual dos dois tons é mais forte?",o:["Tom A","Tom B"],pts:5,make(){const A=Math.random()<.5,f=rnd(300,600);return{ok:A?0:1,play(){Audio.tone(f,.6,"sine",A?.3:.06);setTimeout(()=>Audio.tone(f,.6,"sine",A?.06:.3),800)}}}},
 faixa:{n:"Faixa de frequência",p:"Em que faixa está esse tom?",o:["Grave (< 250 Hz)","Médio","Agudo (> 1,5 kHz)"],pts:5,make(){const k=Math.floor(Math.random()*3),f=[rnd(80,200),rnd(400,700),rnd(1800,3200)][k];return{ok:k,play(){Audio.tone(f,1)}}}},
 oitava:{n:"Intervalos",p:"O segundo tom está…",o:["Na mesma nota","Uma quinta acima","Uma oitava acima"],pts:10,make(){const f=rnd(220,440),k=Math.floor(Math.random()*3),r=[1,1.5,2][k];return{ok:k,play(){Audio.tone(f,.7);setTimeout(()=>Audio.tone(f*r,.7),900)}}}},
 onda:{n:"Forma de onda",p:"Qual é a forma de onda?",o:WN,pts:10,make(){const k=Math.floor(Math.random()*4);return{ok:k,play(){Audio.tone(220,1,WAVES[k],.15)}}}},
 efeito:{n:"Efeitos sonoros",p:"Que efeito sonoro é esse?",o:["Passos","Impacto","Porta rangendo"],pts:10,make(){const k=Math.floor(Math.random()*3);return{ok:k,play(){const c=Audio.ctx();if(k===0)[0,.45,.9].forEach(t=>setTimeout(()=>burst(c,.12,350,.5),t*1000));else if(k===1){Audio.tone(55,1.2,"sine",.6);burst(c,.6,250,.7)}else{const o=c.createOscillator(),g=c.createGain();o.type="sawtooth";o.frequency.setValueAtTime(220,c.currentTime);o.frequency.linearRampToValueAtTime(90,c.currentTime+1.2);g.gain.setValueAtTime(.08,c.currentTime);g.gain.linearRampToValueAtTime(.0001,c.currentTime+1.2);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+1.2)}}}}}
};
$("chT").innerHTML=Object.entries(CH).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join("");
$("chA").hidden=$("chB").hidden=true;
let cur=null;
async function chPlay(){try{await Audio.resume();const t=CH[$("chT").value];
 if(!cur){cur=t.make();$("ch").textContent=t.p;const box=$("chOpts");box.innerHTML="";$("chm").textContent="";
  t.o.forEach((o,i)=>{const b=document.createElement("button");b.textContent=o;b.onclick=()=>chAnswer(i,t,box);box.appendChild(b)});$("chP").textContent="Ouvir de novo"}
 cur.play()}catch(e){$("chm").textContent="Erro de áudio: "+e.message}}
function chAnswer(i,t,box){if(!cur)return;const ok=i===cur.ok;State.total++;if(ok){State.right++;State.score+=t.pts}save();render();
 $("chm").textContent=ok?`Correto! +${t.pts} pontos.`:"Era: "+t.o[cur.ok]+".";cur=null;box.querySelectorAll("button").forEach(b=>b.disabled=true);$("chP").textContent="Novo desafio"}
$("chP").onclick=chPlay;
$("chT").onchange=()=>{cur=null;$("chOpts").innerHTML="";$("chm").textContent="";$("ch").textContent="Clique em “Novo desafio”.";$("chP").textContent="Novo desafio"};

addEventListener("resize",()=>{draw1();draw2()});
