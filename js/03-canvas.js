"use strict";
function fit(c){const r=devicePixelRatio||1;c.width=c.clientWidth*r;c.height=c.clientHeight*r;return c.getContext("2d")}
function line(c,fn,n){const g=fit(c),w=c.width,h=c.height;g.clearRect(0,0,w,h);g.strokeStyle="#020202";g.lineWidth=2;g.beginPath();
 for(let i=0;i<n;i++){const x=i/(n-1)*w,y=h/2-fn(i/(n-1))*h/2*.9;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();return g}

