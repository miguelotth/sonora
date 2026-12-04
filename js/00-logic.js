"use strict";
const SonoraLogic=(()=>{
 const noteHz=m=>440*2**((m-69)/12);
 const nyquistOk=(fs,f)=>fs/2>=f;
 const levels=bits=>2**bits;
 const pointsFor=d=>10*d;
 const accuracy=(right,total)=>total?Math.round(100*right/total):null;
 const vlq=n=>{const b=[n&127];while(n>>=7)b.unshift((n&127)|128);return b};
 function buildMidi(seq,bpm,ppq=480){
  const ev=[];let last=0;
  seq.forEach(n=>{const on=Math.round(n.t*2*ppq);ev.push(...vlq(Math.max(0,on-last)),0x90,n.m,100,...vlq(ppq/2),0x80,n.m,0);last=on+ppq/2});
  const mpq=Math.round(6e7/bpm),tr=[0,0xFF,0x51,3,mpq>>16&255,mpq>>8&255,mpq&255,...ev,0,0xFF,0x2F,0];
  const u32=n=>[n>>>24,n>>16&255,n>>8&255,n&255],tag=s=>[...s].map(c=>c.charCodeAt());
  return new Uint8Array([...tag("MThd"),...u32(6),0,0,0,1,ppq>>8,ppq&255,...tag("MTrk"),...u32(tr.length),...tr]);
 }
 function parseMidi(b){
  const u16=i=>(b[i]<<8)|b[i+1],u32=i=>b[i]*2**24+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3],tag=i=>String.fromCharCode(b[i],b[i+1],b[i+2],b[i+3]);
  if(b.length<14||tag(0)!=="MThd")throw new Error("Arquivo MIDI inválido");
  const ntr=u16(10),ppq=u16(12);let p=8+u32(4),tempo=0;const raw=[];
  const rd=()=>{let v=0,c;do{c=b[p++];v=(v<<7)|(c&127)}while(c&128);return v};
  for(let t=0;t<ntr;t++){
   if(tag(p)!=="MTrk")throw new Error("Trilha MIDI inválida");
   const end=p+8+u32(p+4);p+=8;let tick=0,run=0;
   while(p<end){
    tick+=rd();let st=b[p];if(st&128){p++;if(st<0xF0)run=st}else st=run;
    if(st===0xFF){const ty=b[p++],len=rd();if(ty===0x51&&!tempo)tempo=(b[p]<<16)|(b[p+1]<<8)|b[p+2];p+=len}
    else if(st===0xF0||st===0xF7){p+=rd()}
    else{const k=st&0xF0,n=b[p++],v=(k===0xC0||k===0xD0)?0:b[p++];
     if(k===0x90&&v>0)raw.push({on:1,tick,m:n,ch:st&15});else if(k===0x80||(k===0x90&&v===0))raw.push({on:0,tick,m:n,ch:st&15})}
   }
   p=end;
  }
  tempo=tempo||500000;const sec=k=>k*tempo/ppq/1e6,open={},notes=[];
  raw.sort((a,c)=>a.tick-c.tick||a.on-c.on);
  raw.forEach(e=>{const key=e.ch+":"+e.m;if(e.on)(open[key]=open[key]||[]).push(e.tick);else if(open[key]&&open[key].length){const s=open[key].shift();notes.push({m:e.m,t:sec(s),d:sec(e.tick-s)})}});
  notes.sort((a,c)=>a.t-c.t);
  return{ppq,bpm:Math.round(6e7/tempo),notes,duration:notes.reduce((mx,n)=>Math.max(mx,n.t+n.d),0)};
 }
 return{noteHz,nyquistOk,levels,pointsFor,accuracy,vlq,buildMidi,parseMidi};
})();
if(typeof module!=="undefined")module.exports=SonoraLogic;
