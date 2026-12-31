require('dotenv').config({quiet:true});
const express = require('express');

// The historical Dark Sky provider is retired. Preserve the original API and
// request contract for learning/fixture use; no new third-party service is used.
function createApp({fetchImpl=globalThis.fetch, env=process.env}={}) {
  const app = express();
  app.use(express.json({limit:'16kb'}));
  app.use((req,res,next) => {
    res.header('Access-Control-Allow-Origin','*');
    res.header('Access-Control-Allow-Headers','Origin, X-Requested-With, Content-Type, Accept');
    next();
  });
  app.get('/getWeather/:latlong', async (req,res) => {
    const parts=req.params.latlong.split(',');
    const [lat,lon]=parts.map(Number);
    if(parts.length!==2 || parts.some(v=>!v.trim()) || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat)>90 || Math.abs(lon)>180) return res.status(400).json({});
    if(!env.DARK_SKY_KEY || !env.GMAP_KEY) return res.status(503).json({error:'Historical provider credentials required'});
    try {
      const geo=new URL('https://maps.googleapis.com/maps/api/geocode/json');
      geo.searchParams.set('latlng',lat+','+lon);
      geo.searchParams.set('key',env.GMAP_KEY);
      const weather=new URL('https://api.darksky.net/forecast/'+encodeURIComponent(env.DARK_SKY_KEY)+'/'+lat+','+lon);
      weather.searchParams.set('exclude','minutely,hourly,daily,alerts,flags');
      const [g,w]=await Promise.all([fetchImpl(geo,{signal:AbortSignal.timeout(8000)}),fetchImpl(weather,{signal:AbortSignal.timeout(8000)})]);
      if(!g.ok||!w.ok) throw Error('Provider unavailable');
      const [geoData,weatherData]=await Promise.all([g.json(),w.json()]);
      const city=geoData.results?.flatMap(r=>r.address_components||[]).find(c=>c.types?.includes('locality'))?.long_name;
      return res.status(200).json({...weatherData,city});
    } catch { return res.status(502).json({}); }
  });
  return app;
}
if(require.main===module) createApp().listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('Historical proxy listening on loopback.'));
module.exports={createApp};
