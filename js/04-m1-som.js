"use strict";
let osc1=null;
function draw1(){const f=+$("f1").value,a=$("a1").value/100;$("f1v").textContent=f;$("a1v").textContent=Math.round(a*100);
 line($("c1"),t=>a*Math.sin(2*Math.PI*f/100*t*4),400);
 $("e1").textContent=`λ ≈ ${(343/f).toFixed(2)} m · ${f<250?"som grave":f<1000?"som médio":"som agudo"} · ${a<.3?"fraco":a<.7?"moderado":"forte"}`;
 if(osc1){osc1.o.frequency.value=f;osc1.g.gain.value=a*.3}}
["f1","a1"].forEach(i=>$(i).oninput=draw1);
$("p1").onclick=async()=>{try{if(osc1){osc1.o.stop();osc1=null;$("p1").textContent="Ouvir";return}
 const c=await Audio.resume(),o=c.createOscillator(),g=c.createGain();o.connect(g).connect(c.destination);o.start();osc1={o,g};$("p1").textContent="Parar";draw1();mark("m1")}catch(e){$("e1").textContent="Erro de áudio: "+e.message}};
draw1();

