"use strict";
const L={amb:null,mus:null},used=new Set();
function noiseBuf(c){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function burst(c,dur,fc,g0){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noiseBuf(c);f.type="lowpass";f.frequency.value=fc;g.gain.setValueAtTime(g0,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+dur);s.connect(f).connect(g).connect(c.destination);s.start();s.stop(c.currentTime+dur)}
async function setLayer(name,on){const c=await Audio.resume();if(L[name]){L[name].stop();L[name]=null}if(!on)return desc5();
 if(name==="amb"){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();s.buffer=noiseBuf(c);s.loop=true;f.type="lowpass";f.frequency.value=500;g.gain.value=.15;lfo.frequency.value=.2;lg.gain.value=300;lfo.connect(lg).connect(f.frequency);s.connect(f).connect(g).connect(c.destination);s.start();lfo.start();L.amb={stop(){s.stop();lfo.stop()}}}
 else{const tense=$("mood").value==="tenso",ch=tense?[110,116.5,155.6,164.8]:[130.8,164.8,196,261.6],g=c.createGain();g.gain.value=tense?.05:.09;g.connect(c.destination);const os=ch.map(f=>{const o=c.createOscillator();o.type=tense?"sawtooth":"triangle";o.frequency.value=f;o.detune.value=tense?Math.random()*30-15:0;o.connect(g);o.start();return o});L.mus={stop(){os.forEach(o=>o.stop());g.disconnect()}}}
 used.add(name);desc5()}
function desc5(){const a=!!L.amb,m=!!L.mus,t=$("mood").value==="tenso";
 $("e5").textContent=!a&&!m?"Cena muda: sem som, nada indica onde estamos nem o que sentir.":a&&!m?"Só ambiência: sabemos que estamos ao ar livre, mas a emoção é neutra.":!a&&m?(t?"Só trilha tensa: algo está errado, mas não sabemos onde.":"Só trilha calma: a cena parece tranquila, porém sem lugar definido."):(t?"Ambiência + trilha tensa: um lugar aberto e ameaçador — o espectador antecipa perigo.":"Ambiência + trilha calma: uma noite serena e acolhedora.");
 if(used.size>=3)mark("m5")}
$("lAmb").onchange=e=>setLayer("amb",e.target.checked).catch(x=>$("e5").textContent="Erro de áudio: "+x.message);
$("lMus").onchange=e=>setLayer("mus",e.target.checked).catch(x=>$("e5").textContent="Erro de áudio: "+x.message);
$("mood").onchange=()=>{$("lMus").checked=true;setLayer("mus",true).catch(x=>$("e5").textContent="Erro de áudio: "+x.message)};
document.querySelectorAll("[data-sfx]").forEach(b=>b.onclick=async()=>{try{const c=await Audio.resume(),k=b.dataset.sfx;
 if(k==="passos")[0,.45,.9,1.35].forEach(t=>setTimeout(()=>burst(c,.12,350,.5),t*1000));
 else if(k==="impacto"){Audio.tone(55,1.2,"sine",.6);burst(c,.6,250,.7)}
 else{const o=c.createOscillator(),g=c.createGain();o.type="sawtooth";o.frequency.setValueAtTime(220,c.currentTime);o.frequency.linearRampToValueAtTime(90,c.currentTime+1.2);g.gain.setValueAtTime(.08,c.currentTime);g.gain.linearRampToValueAtTime(.0001,c.currentTime+1.2);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+1.2)}
 used.add(k);desc5()}catch(e){$("e5b").textContent="Erro de áudio: "+e.message}});
$("dlg").onclick=()=>{if(!("speechSynthesis" in window)){$("e5b").textContent="Este navegador não oferece síntese de voz.";return}
 const u=new SpeechSynthesisUtterance("Não estamos sozinhos.");u.lang="pt-BR";speechSynthesis.cancel();speechSynthesis.speak(u);$("e5b").textContent="O diálogo carrega a informação que a imagem não mostra.";used.add("dlg");desc5()};

