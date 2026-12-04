"use strict";
const notes=[[60,"C",0,"a"],[61,"",1,"w"],[62,"D",0,"s"],[63,"",1,"e"],[64,"E",0,"d"],[65,"F",0,"f"],[66,"",1,"t"],[67,"G",0,"g"],[68,"",1,"y"],[69,"A",0,"h"],[70,"",1,"u"],[71,"B",0,"j"],[72,"C",0,"k"]];
let rec=false,seq=[],t0=0,playing=[];
function hit(m,el){Audio.resume().then(()=>{Audio.tone(noteHz(m),.8,"triangle",.25)});if(el){el.classList.add("on");setTimeout(()=>el.classList.remove("on"),150)}
 if(rec){seq.push({m,t:(performance.now()-t0)/1000});$("e4").textContent=seq.length+" notas gravadas."}}
notes.forEach(([m,l,b,k])=>{const e=document.createElement("button");e.className="key"+(b?" b":"");e.textContent=l;e.dataset.m=m;e.setAttribute("aria-label","Nota MIDI "+m);e.onpointerdown=()=>hit(m,e);$("keys").appendChild(e)});
addEventListener("keydown",e=>{if(e.repeat||/INPUT|SELECT/.test(e.target.tagName))return;const n=notes.find(x=>x[3]===e.key.toLowerCase());if(n)hit(n[0],document.querySelector(`[data-m="${n[0]}"]`))});
$("bpm").oninput=e=>$("bpmv").textContent=e.target.value;
$("rec").onclick=()=>{rec=!rec;$("rec").textContent=rec?"Parar gravação":"Gravar";if(rec){seq=[];t0=performance.now();$("e4").textContent="Gravando…"}else{$("e4").textContent=seq.length?seq.length+" notas gravadas.":"Sequência vazia.";if(seq.length)mark("m4")}};
$("play").onclick=async()=>{if(!seq.length){$("e4").textContent="Grave algumas notas primeiro.";return}
 playing.forEach(clearTimeout);const k=120/$("bpm").value;playing=seq.map(n=>setTimeout(()=>hit(n.m,document.querySelector(`[data-m="${n.m}"]`)),n.t*k*1000))};
$("clr").onclick=()=>{seq=[];playing.forEach(clearTimeout);$("e4").textContent="Sequência vazia."};
$("dl").onclick=()=>{if(!seq.length){$("e4").textContent="Nada para exportar.";return}
 const bytes=SonoraLogic.buildMidi(seq,+$("bpm").value);
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([bytes],{type:"audio/midi"}));a.download="sonora.mid";a.click();URL.revokeObjectURL(a.href)};

