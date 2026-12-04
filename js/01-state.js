"use strict";
const State={score:0,right:0,total:0,done:new Set(),history:[]};
try{Object.assign(State,JSON.parse(localStorage.getItem("sonora")||"{}"));State.done=new Set(State.done)}catch(e){}
const $=id=>document.getElementById(id);
function save(){try{localStorage.setItem("sonora",JSON.stringify({...State,done:[...State.done]}))}catch(e){}}
function mark(m){State.done.add(m);render();save()}
function render(){$("pModules").textContent=State.done.size+"/6";$("pScore").textContent=State.score;$("pRate").textContent=(r=>r===null?"—":r+"%")(SonoraLogic.accuracy(State.right,State.total))}
render();

