"use strict";
let micStream=null,micRaf=0,micCtx=null;
$("mic").onclick=async()=>{
 if(micStream){micStream.getTracks().forEach(t=>t.stop());cancelAnimationFrame(micRaf);micCtx.close();micStream=null;$("mic").textContent="Ativar microfone";$("e2").textContent="Microfone encerrado.";return}
 if(!navigator.mediaDevices?.getUserMedia){$("e2").className="msg err";$("e2").textContent="Este navegador não oferece captura de áudio (ou a página não usa HTTPS).";return}
 try{micStream=await navigator.mediaDevices.getUserMedia({audio:true});micCtx=new AudioContext();const an=micCtx.createAnalyser();an.fftSize=1024;micCtx.createMediaStreamSource(micStream).connect(an);
  const buf=new Float32Array(an.fftSize);$("e2").className="msg";$("e2").textContent="Capturando em "+micCtx.sampleRate+" Hz.";$("mic").textContent="Parar";mark("m2");
  (function loop(){an.getFloatTimeDomainData(buf);line($("c2"),t=>buf[Math.floor(t*(buf.length-1))]*2,buf.length);
   $("lvl").value=Math.min(1,Math.sqrt(buf.reduce((s,x)=>s+x*x,0)/buf.length)*4);micRaf=requestAnimationFrame(loop)})()
 }catch(e){micStream=null;$("e2").className="msg err";$("e2").textContent=({NotAllowedError:"Permissão negada. Se o navegador nem chegou a perguntar, esta página está dentro de um quadro sem acesso ao microfone: abra o link do artefato em uma aba nova (ou baixe o arquivo e abra no navegador) e permita o microfone no ícone de cadeado.",SecurityError:"Bloqueado por segurança: o microfone só funciona em páginas HTTPS abertas diretamente.",NotFoundError:"Nenhum microfone encontrado.",NotReadableError:"Microfone em uso por outro aplicativo."})[e.name]||"Falha ao acessar o microfone: "+e.message}};
function draw2(){const fs=+$("fs").value,b=+$("bd").value,f=440,L=SonoraLogic.levels(b);$("fsv").textContent=fs;$("bdv").textContent=b;
 const c=$("c2b"),g=fit(c);
 const N=Math.max(2,Math.round(fs*.01)),W=c.width,H=c.height;g.clearRect(0,0,W,H);g.strokeStyle="#CFC5BF";g.beginPath();
 for(let x=0;x<W;x++){const y=H/2-Math.sin(2*Math.PI*f*.01*x/W)*H*.45;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
 g.fillStyle="#020202";g.strokeStyle="#020202";g.beginPath();
 for(let i=0;i<N;i++){const t=i/N,v=Math.sin(2*Math.PI*f*.01*t),q=Math.round((v+1)/2*(L-1))/(L-1)*2-1,x=t*W,y=H/2-q*H*.45;i?g.lineTo(x,y):g.moveTo(x,y);g.fillRect(x-2,y-2,4,4)}g.stroke();
 $("nyq").textContent=SonoraLogic.nyquistOk(fs,f)?`Nyquist: ${fs/2} Hz ≥ 440 Hz — o tom é representado. ${L} níveis.`:`Nyquist: ${fs/2} Hz < 440 Hz — ocorre aliasing! ${L} níveis.`}
["fs","bd"].forEach(i=>$(i).oninput=draw2);draw2();
{const c=$("c2"),g=fit(c);g.fillStyle="#3E3732";g.font=14*(devicePixelRatio||1)+"px sans-serif";g.textAlign="center";g.fillText("Ative o microfone para ver o sinal captado",c.width/2,c.height/2)}

