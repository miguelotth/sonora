"use strict";
let mRaf=0,mStop=null;const mSeen=new Set();
function zoomBox(p,src,alt,pix,cap){const f=document.createElement("figure");
 f.innerHTML=`<div class="zoom"><img src="${src}" alt="${alt}" style="width:100%${pix?";image-rendering:pixelated":""}"></div><label>Zoom: <b>1</b>×<input type="range" min="1" max="8" value="1" aria-label="Zoom"></label><figcaption class="tag">${cap}</figcaption>`;
 const im=f.querySelector("img"),b=f.querySelector("b");f.querySelector("input").oninput=e=>{im.style.width=100*e.target.value+"%";b.textContent=e.target.value};p.appendChild(f)}
const MEDIA=[
{t:"Imagem matricial",render(p){p.insertAdjacentHTML("beforeend","<p>Imagem matricial (bitmap) é uma grade de pixels. A primeira foto é um quadro capturado pela webcam; a segunda é a mesma foto com 4 vezes menos pixels em cada lado e só 16 cores (a mesma ideia de taxa de amostragem e de bits do áudio). Os espectrogramas (PNG) vêm da voz gravada pelo microfone: o eixo vertical é a frequência e o escuro indica mais energia. Aumente o zoom e veja os pixels aparecerem.</p>");
 zoomBox(p,"assets/img/foto_capturada.jpg","Foto capturada pela webcam",true,"Antes: quadro da webcam, 436 × 244 pixels e milhões de cores (JPEG, 13 kB)");
 zoomBox(p,"assets/img/foto_reduzida.png","Foto reduzida a 109 por 61 pixels e 16 cores",true,"Depois: 109 × 61 pixels e 16 cores (PNG, 1,5 kB)");
 zoomBox(p,"assets/img/espectrograma_original.png","Espectrograma do áudio original",true,"Antes: 44,1 kHz / 16 bits, com energia até cerca de 16 kHz");
 zoomBox(p,"assets/img/espectrograma_8k.png","Espectrograma do áudio a 8 kHz",true,"Depois: 8 kHz / 8 bits, sem nada acima de 4 kHz (Nyquist)")}},
{t:"Imagem vetorial",render(p){p.insertAdjacentHTML("beforeend","<p>Imagem vetorial (SVG) é descrita por formas e fórmulas, não por pixels: pode ser ampliada sem perder nitidez. Aqui há três exemplos: o desenho do caminho do som até virar número, a forma de onda da voz gravada e a foto da webcam vetorizada (cada mancha de cor virou uma forma). Compare o zoom com o da aba anterior.</p>");
 zoomBox(p,"assets/img/cadeia-adc.svg","Cadeia de digitalização: captação, amostragem, quantização e código binário",false,"Desenho vetorial original (SVG, 4 kB, editável no Inkscape)");
 zoomBox(p,"assets/img/voz-forma-de-onda.svg","Forma de onda da voz capturada pelo microfone",false,"Forma de onda do trecho de voz de 10 s, desenhada como um polígono vetorial (SVG, 20 kB)");
 zoomBox(p,"assets/img/foto-vetorizada.svg","Foto da webcam vetorizada",false,"Foto da webcam vetorizada (SVG, 91 kB): ao ampliar, as formas continuam nítidas em vez de virar quadradinhos");
 p.insertAdjacentHTML("beforeend",'<a href="assets/img/cadeia-adc.svg" download>Baixar cadeia-adc.svg</a> · <a href="assets/img/voz-forma-de-onda.svg" download>Baixar voz-forma-de-onda.svg</a> · <a href="assets/img/foto-vetorizada.svg" download>Baixar foto-vetorizada.svg</a>')}},
{t:"Áudio digitalizado",render(p){p.insertAdjacentHTML("beforeend",`<p>O mesmo trecho de 10 s da voz gravada pelo microfone, digitalizado de duas formas. Ouça e compare: com 8 kHz o som fica abafado (sem agudos) e com 8 bits surge chiado de quantização.</p>
 <b>Original: 44,1 kHz, 16 bits (≈ 882 kB)</b><audio controls preload="none" src="assets/audio/original_44k_16bit.wav"></audio>
 <b>Processado: 8 kHz, 8 bits (≈ 80 kB, 11 vezes menor)</b><audio controls preload="none" src="assets/audio/processado_8k_8bit.wav"></audio>
 <p class="msg">Para gravar a sua voz, use o laboratório de captura do Módulo 02.</p>`)}},
{t:"Música (MIDI)",render(p){p.insertAdjacentHTML("beforeend",`<p>Um arquivo MIDI guarda eventos (nota, instante, velocidade), não som. Este foi extraído da voz gravada: a altura de cada sílaba virou uma nota, formando a melodia da fala. O navegador lê <code>composicao.mid</code> e sintetiza as notas na hora.</p>
 <button id="mdPlay">Tocar</button><button id="mdStop" class="ghost">Parar</button>
 <label>Velocidade: <b id="mdSv">1</b>×<input id="mdSp" type="range" min=".5" max="1.5" step=".1" value="1"></label>
 <p class="msg" id="mdInfo">Carregando…</p><a href="assets/midi/composicao.mid" download>Baixar composicao.mid</a>`);
 let song=null;
 fetch("assets/midi/composicao.mid").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>{song=SonoraLogic.parseMidi(new Uint8Array(b));$("mdInfo").textContent=`${song.notes.length} notas · ${song.bpm} BPM · ${song.duration.toFixed(1)} s`}).catch(()=>{$("mdInfo").className="msg err";$("mdInfo").textContent="Não foi possível carregar o MIDI. Abra a página por um servidor (npm start), não pelo arquivo."});
 $("mdSp").oninput=e=>$("mdSv").textContent=e.target.value;
 $("mdStop").onclick=()=>{if(mStop){mStop();mStop=null}};
 $("mdPlay").onclick=async()=>{if(!song)return;try{if(mStop)mStop();const c=await Audio.resume(),sp=+$("mdSp").value,t0=c.currentTime+.1,os=[];
  song.notes.forEach(n=>{const o=c.createOscillator(),g=c.createGain(),s=t0+n.t/sp,d=Math.max(.15,n.d/sp);o.type=n.m<55?"sine":"triangle";o.frequency.value=SonoraLogic.noteHz(n.m);
   g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.2,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(c.destination);o.start(s);o.stop(s+d+.05);os.push(o)});
  mStop=()=>os.forEach(o=>{try{o.stop()}catch(e){}})}catch(e){$("mdInfo").textContent="Erro de áudio: "+e.message}}}},
{t:"Vídeo",render(p){p.insertAdjacentHTML("beforeend",`<p>Vídeo é uma sequência de imagens (aqui, 30 quadros por segundo) sincronizada com o áudio. Abaixo, o trecho original da gravação (tela e webcam, 1280 × 720) e o recorte tratado só da webcam (436 × 244), ambos com o som da voz.</p>
 <b>Antes: captura original, 10 s (≈ 337 kB)</b><video controls preload="metadata" src="assets/video/captura_original.mp4">Seu navegador não reproduz este vídeo.</video>
 <b>Depois: recorte da webcam, 10 s (≈ 277 kB)</b><video controls preload="metadata" src="assets/video/captura_webcam.mp4" style="max-width:640px">Seu navegador não reproduz este vídeo.</video>
 <p class="msg">Produção: gravação da apresentação com webcam e microfone, corte de 10 s, recorte do quadro da webcam e codificação em MP4 (H.264 + AAC) com FFmpeg.</p>`)}},
{t:"Animação",render(p){p.insertAdjacentHTML("beforeend",`<figure><img src="assets/img/animacao_webcam.gif" alt="Animação em GIF feita com 3 segundos da webcam" style="width:100%;max-width:480px"><figcaption class="tag">GIF animado: 3 s da webcam, 30 quadros a 10 por segundo (≈ 309 kB)</figcaption></figure>
 <p>Animação em Canvas: cada ponto é uma partícula de ar que só vai e volta. O que viaja é a perturbação, formando regiões de compressão e rarefação. O ponto destacado mostra uma partícula oscilando.</p>
 <canvas id="anC" style="height:200px" aria-label="Animação de propagação do som"></canvas>
 <label>Frequência: <b id="anFv">2</b> ciclos<input id="anF" type="range" min="1" max="8" value="2"></label>
 <label>Amplitude<input id="anA" type="range" min="0" max="100" value="50"></label><button id="anP" class="ghost"></button>`);
 let run=!matchMedia("(prefers-reduced-motion: reduce)").matches,t=0,last=performance.now();const c=$("anC"),btn=$("anP");btn.textContent=run?"Pausar":"Continuar";
 btn.onclick=()=>{run=!run;btn.textContent=run?"Pausar":"Continuar"};
 (function loop(now){const g=fit(c),W=c.width,H=c.height,f=+$("anF").value,A=$("anA").value/100*W*.035,r=devicePixelRatio||1;$("anFv").textContent=f;if(run)t+=(now-last)/1000;last=now;
  g.clearRect(0,0,W,H);for(let row=0;row<7;row++)for(let i=0;i<90;i++){const hi=row===3&&i%9===0,x=i/89*W+A*Math.sin(2*Math.PI*(f*i/89-t));g.fillStyle=hi?"#020202":"#CFC5BF";g.beginPath();g.arc(x,(row+.5)*H/7,(hi?5:2.5)*r,0,7);g.fill()}
  mRaf=requestAnimationFrame(loop)})(performance.now())}}
];
function showMedia(i){cancelAnimationFrame(mRaf);if(mStop){mStop();mStop=null}const p=$("mpanel");p.innerHTML=`<h3 style="font-size:20px;margin-bottom:8px">${MEDIA[i].t}</h3>`;MEDIA[i].render(p);
 document.querySelectorAll("#mtabs button").forEach((b,j)=>b.setAttribute("aria-selected",j===i));mSeen.add(i);if(mSeen.size===MEDIA.length)mark("m7")}
MEDIA.forEach((m,i)=>{const b=document.createElement("button");b.className="ghost";b.textContent=m.t;b.setAttribute("role","tab");b.onclick=()=>showMedia(i);$("mtabs").appendChild(b)});
showMedia(0);
