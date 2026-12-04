"use strict";
const lab={on:false};
function buildLab(c){const src=$("src").value,f=+$("f3").value;
 if(src==="noise"){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;lab.s=c.createBufferSource();lab.s.buffer=b;lab.s.loop=true}
 else{lab.s=c.createOscillator();lab.s.type=src;lab.s.frequency.value=f}
 lab.eq=[["lowshelf",250],["peaking",1000],["highshelf",4000]].map(([t,fr],i)=>{const n=c.createBiquadFilter();n.type=t;n.frequency.value=fr;n.gain.value=+document.querySelector(`[data-eq="${i}"]`).value;return n});
 lab.vol=c.createGain();lab.vol.gain.value=$("vol").value/100*.4;lab.an=c.createAnalyser();lab.an.fftSize=2048;
 lab.dl=c.createDelay();lab.dl.delayTime.value=.28;lab.fb=c.createGain();lab.fb.gain.value=.4;lab.wet=c.createGain();lab.wet.gain.value=$("echo").checked?.6:0;
 let n=lab.s;lab.eq.forEach(e=>{n.connect(e);n=e});n.connect(lab.vol);n.connect(lab.dl);lab.dl.connect(lab.fb).connect(lab.dl);lab.dl.connect(lab.wet).connect(lab.vol);
 lab.vol.connect(lab.an);lab.an.connect(c.destination);lab.s.start()}
function loop3(){if(!lab.on)return;const w=new Float32Array(lab.an.fftSize),s=new Uint8Array(lab.an.frequencyBinCount);lab.an.getFloatTimeDomainData(w);lab.an.getByteFrequencyData(s);
 line($("c3w"),t=>w[Math.floor(t*(w.length-1))]*2.5,512);
 const c=$("c3f"),g=fit(c);g.fillStyle="#3E3732";const bars=96,bw=c.width/bars;for(let i=0;i<bars;i++){const v=s[Math.floor(i*i/bars*s.length/bars*1.0)+i]/255;g.fillRect(i*bw,c.height*(1-v),bw-1,c.height*v)}
 requestAnimationFrame(loop3)}
$("p3").onclick=async()=>{try{if(lab.on){lab.on=false;lab.s.stop();$("p3").textContent="Reproduzir";return}
 const c=await Audio.resume();buildLab(c);lab.on=true;$("p3").textContent="Parar";mark("m3");loop3()}catch(e){alert("Erro de áudio: "+e.message)}};
$("src").onchange=async()=>{if(lab.on){lab.s.stop();buildLab(await Audio.resume())}};
$("f3").oninput=e=>{$("f3v").textContent=e.target.value;if(lab.on&&lab.s.frequency)lab.s.frequency.value=+e.target.value};
$("vol").oninput=e=>{if(lab.on)lab.vol.gain.value=e.target.value/100*.4};
document.querySelectorAll("[data-eq]").forEach(r=>r.oninput=()=>{$(["gl","gm","gh"][r.dataset.eq]).textContent=r.value;if(lab.on)lab.eq[r.dataset.eq].gain.value=+r.value});
$("echo").onchange=e=>{if(lab.on)lab.wet.gain.value=e.target.checked?.6:0};


function labHint(id,msg){const c=$(id),g=fit(c);g.fillStyle="#3E3732";g.font=14*(devicePixelRatio||1)+"px sans-serif";g.textAlign="center";g.fillText(msg,c.width/2,c.height/2)}
labHint("c3w","Forma de onda: clique em Reproduzir");labHint("c3f","Espectro de frequências: clique em Reproduzir");
