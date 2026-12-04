const http=require("http"),fs=require("fs"),path=require("path"),PORT=process.env.PORT||8000;
const T={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".woff2":"font/woff2",".svg":"image/svg+xml",".png":"image/png",".jpg":"image/jpeg",".wav":"audio/wav",".mp3":"audio/mpeg",".mid":"audio/midi",".mp4":"video/mp4",".webm":"video/webm",".json":"application/json",".txt":"text/plain; charset=utf-8",".md":"text/plain; charset=utf-8"};
http.createServer((req,res)=>{
 let p=decodeURIComponent(req.url.split("?")[0]);if(p==="/")p="/index.html";
 const f=path.join(__dirname,path.normalize(p));
 if(!f.startsWith(__dirname)){res.writeHead(403);return res.end("Proibido")}
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end("Não encontrado")}res.writeHead(200,{"Content-Type":T[path.extname(f)]||"application/octet-stream"});res.end(d)});
}).listen(PORT,()=>console.log(`SONORA em http://localhost:${PORT}`));
