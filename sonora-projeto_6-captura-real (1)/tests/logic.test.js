const test=require("node:test"),assert=require("node:assert/strict"),L=require("../js/00-logic.js");
test("noteHz: A4=440, oitava dobra a frequência",()=>{assert.equal(L.noteHz(69),440);assert.equal(L.noteHz(81),880);assert.ok(Math.abs(L.noteHz(60)-261.63)<.01)});
test("Nyquist",()=>{assert.equal(L.nyquistOk(8000,440),true);assert.equal(L.nyquistOk(800,440),false);assert.equal(L.nyquistOk(880,440),true)});
test("níveis de quantização",()=>{assert.equal(L.levels(8),256);assert.equal(L.levels(16),65536);assert.equal(L.levels(1),2)});
test("pontuação por dificuldade",()=>{assert.deepEqual([1,2,3].map(L.pointsFor),[10,20,30])});
test("taxa de acertos",()=>{assert.equal(L.accuracy(3,4),75);assert.equal(L.accuracy(1,3),33);assert.equal(L.accuracy(0,0),null)});
test("vlq do MIDI",()=>{assert.deepEqual(L.vlq(0),[0]);assert.deepEqual(L.vlq(127),[127]);assert.deepEqual(L.vlq(240),[0x81,0x70]);assert.deepEqual(L.vlq(480),[0x83,0x60])});
test("arquivo MIDI: cabeçalho, tempo, tamanho da trilha e fim",()=>{
 const b=L.buildMidi([{m:60,t:0},{m:64,t:.5}],120);
 assert.equal(String.fromCharCode(...b.slice(0,4)),"MThd");assert.equal(String.fromCharCode(...b.slice(14,18)),"MTrk");
 assert.equal((b[12]<<8)|b[13],480);
 assert.deepEqual([...b.slice(22,29)],[0,0xFF,0x51,3,0x07,0xA1,0x20]);
 const len=(b[18]<<24)|(b[19]<<16)|(b[20]<<8)|b[21];assert.equal(len,b.length-22);
 assert.deepEqual([...b.slice(-3)],[0xFF,0x2F,0]);
 assert.ok(L.buildMidi([],90).length>0);
});

test("parseMidi lê o que buildMidi escreve",()=>{
 const r=L.parseMidi(L.buildMidi([{m:60,t:0},{m:64,t:.5}],120));
 assert.equal(r.notes.length,2);assert.deepEqual(r.notes.map(n=>n.m),[60,64]);assert.equal(r.bpm,120);
 assert.ok(Math.abs(r.notes[1].t-.5)<1e-6);assert.ok(Math.abs(r.notes[0].d-.25)<1e-6);
});
test("parseMidi lê a composição original e rejeita lixo",()=>{
 const r=L.parseMidi(new Uint8Array(require("fs").readFileSync(__dirname+"/../assets/midi/composicao.mid")));
 assert.equal(r.notes.length,39);assert.equal(r.bpm,120);assert.ok(r.duration>9&&r.duration<11);
 assert.throws(()=>L.parseMidi(new Uint8Array([1,2,3])));
});
