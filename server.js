import http from 'node:http';
import {readFile} from 'node:fs/promises';
const types={'index.html':'text/html','style.css':'text/css','main.js':'text/javascript','world.js':'text/javascript'};
http.createServer(async(q,r)=>{
  const f=q.url.split('?')[0].slice(1)||'index.html';
  if(!types[f]){r.writeHead(404);return r.end('Not found')}
  try{const b=await readFile(new URL(f,import.meta.url));r.writeHead(200,{'Content-Type':types[f]+'; charset=utf-8'});r.end(b)}
  catch(e){console.error(e);r.writeHead(500);r.end('Server error')}
}).listen(process.env.PORT||3000,()=>console.log('running'));
