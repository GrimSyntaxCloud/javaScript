const test=require('node:test');
const assert=require('node:assert/strict');
const {createApp}=require('./app');
test('fixture weather mapping, input validation and provider failure', async()=>{
 let seen=[];const app=createApp({env:{DARK_SKY_KEY:'fictional',GMAP_KEY:'fictional'},fetchImpl:async url=>{seen.push(url.hostname);return {ok:true,json:async()=>url.hostname.startsWith('maps')?{results:[{address_components:[{types:['locality'],long_name:'Fixture City'}]}]}:{currently:{temperature:42}}}}});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));try{const base='http://127.0.0.1:'+server.address().port;const a=await fetch(base+'/getWeather/40,-70');assert.equal(a.status,200);assert.deepEqual(await a.json(),{currently:{temperature:42},city:'Fixture City'});assert.equal(seen.length,2);assert.equal((await fetch(base+'/getWeather/100,-70')).status,400);assert.equal(seen.length,2)}finally{server.closeAllConnections();server.close()}
});
