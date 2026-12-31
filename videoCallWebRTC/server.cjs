const http=require('node:http');
const {readFile}=require('node:fs/promises');
const {randomUUID}=require('node:crypto');
const path=require('node:path');
const {WebSocketServer,WebSocket}=require('ws');

function createServer() {
 const rooms=new Map();
 const allowed={'/':'index.html','/index.html':'index.html','/dist/home.js':'dist/home.js','/dist/home.js.LICENSE.txt':'dist/home.js.LICENSE.txt'};
 const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  const file=allowed[url.pathname];
  if(req.method!=='GET'||typeof file!=='string'){res.writeHead(404);return res.end();}
  try{const data=await readFile(path.join(__dirname,file));res.writeHead(200,{'Content-Type':file.endsWith('.html')?'text/html':'application/javascript','X-Content-Type-Options':'nosniff'});res.end(data);}catch{res.writeHead(404);res.end();}
 });
 const wss=new WebSocketServer({noServer:true,maxPayload:65536});
 server.on('upgrade',(req,socket,head)=>{
  const host=req.headers.host;
  if(req.url!=='/signal'||!/^127\.0\.0\.1:\d+$|^localhost:\d+$/.test(host||'')||req.headers.origin!=='http://'+host){socket.destroy();return;}
  wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));
 });
 const send=(ws,msg)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(msg));};
 wss.on('connection',ws=>{
  ws.id=randomUUID();let room;let windowStart=Date.now();let count=0;
  const fail=message=>send(ws,{type:'error',message});
  ws.on('message',raw=>{
   if(Date.now()-windowStart>1000){count=0;windowStart=Date.now();}
   if(++count>150){ws.close(1008,'Rate limit');return;}
   let m;try{m=JSON.parse(raw);}catch{return fail('Invalid message');}
   if(!m||typeof m!=='object')return fail('Invalid message');
   if(m.type==='create'||m.type==='join'){
    if(room||typeof m.room!=='string'||!/^[a-z0-9_-]{1,64}$/.test(m.room))return fail('Invalid room');
    if(m.type==='create'&&rooms.has(m.room))return fail('Room already exists');
    if(m.type==='join'&&!rooms.has(m.room))return fail('Room does not exist');
    if(!rooms.has(m.room))rooms.set(m.room,new Map());
    const peers=rooms.get(m.room);if(peers.size>=4)return fail('Room full');
    room=m.room;send(ws,{type:'joined',room,peers:[...peers.keys()]});peers.set(ws.id,ws);return;
   }
   if(!room||!['offer','answer','ice'].includes(m.type)||typeof m.to!=='string'||m.to===ws.id)return fail('Invalid signal');
   const target=rooms.get(room)?.get(m.to);
   if(!target)return fail('Unknown peer');
   if(!m.data||typeof m.data!=='object')return fail('Invalid signal data');
   send(target,{type:m.type,from:ws.id,data:m.data});
  });
  ws.on('close',()=>{if(!room)return;const peers=rooms.get(room);peers?.delete(ws.id);if(!peers?.size)rooms.delete(room);else for(const other of peers.values())send(other,{type:'left',from:ws.id});});
 });
 return server;
}
if(require.main===module)createServer().listen(Number(process.env.PORT||8080),'127.0.0.1',()=>console.log('Video exercise on loopback only.'));
module.exports={createServer};
