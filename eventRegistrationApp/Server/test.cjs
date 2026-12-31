const test=require('node:test');const assert=require('node:assert/strict');const app=require('./app');
test('registration validation and sample statistics',async()=>{
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base='http://127.0.0.1:'+server.address().port;
 try{
 const post=body=>fetch(base+'/registration',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await post({username:''})).status,400);
 const [valid,stats]=await Promise.all([post({username:'Fixture',email:'fixture@example.invalid'}),fetch(base+'/statistics')]);
 assert.equal(valid.status,200);assert.match((await valid.json()).message,/Fixture/);assert.equal(stats.status,200);assert.deepEqual((await stats.json()).experience,[35,40,25]);
 }finally{server.closeAllConnections();server.close()}
});
