"use strict";
const Audio=(()=>{let ctx;const get=()=>ctx||(ctx=new(window.AudioContext||window.webkitAudioContext)());
 return{ctx:get,async resume(){const c=get();if(c.state==="suspended")await c.resume();return c},
 tone(f,dur,type="sine",g=.2){const c=get(),o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(g,c.currentTime);v.gain.exponentialRampToValueAtTime(.0001,c.currentTime+dur);o.connect(v).connect(c.destination);o.start();o.stop(c.currentTime+dur)}}})();
const noteHz=SonoraLogic.noteHz;

