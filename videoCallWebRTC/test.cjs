const test=require('node:test');const assert=require('node:assert/strict');const {WebSocket}=require('ws');const {once}=require('node:events');const {createServer}=require('./server.cjs');
test('loopback signal rooms isolate peers and close disconnected connections',async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const host='127.0.0.1:'+server.address().port;
 const clients=[];async function connect(){const c=new WebSocket('ws://'+host+'/signal',{origin:'http://'+host});clients.push(c);await once(c,'open');return c;}
 async function request(c,m){const next=once(c,'message');c.send(JSON.stringify(m));return JSON.parse((await next)[0]);}
 try{
 const a=await connect(),b=await connect(),c=await connect();
 assert.deepEqual(await request(a,{type:'create',room:'one'}),{type:'joined',room:'one',peers:[]});
 const joined=await request(b,{type:'join',room:'one'});assert.equal(joined.peers.length,1);
 await request(c,{type:'create',room:'two'});
 assert.equal((await request(c,{type:'offer',to:joined.peers[0],data:{type:'offer'}})).type,'error');
 const next=once(a,'message');b.send(JSON.stringify({type:'offer',to:joined.peers[0],data:{type:'offer'}}));
 assert.equal(JSON.parse((await next)[0]).type,'offer');
 const left=once(a,'message');b.close();assert.equal(JSON.parse((await left)[0]).type,'left');
 }finally{for(const c of clients)c.terminate();server.closeAllConnections();server.close();}
});
