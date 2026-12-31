const http = require('node:http');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const files = {'/': ['index.html','text/html'], '/index.html':['index.html','text/html'], '/src/css/styles.css':['src/css/styles.css','text/css'], '/src/js/toDoList.js':['src/js/toDoList.js','text/javascript']};
http.createServer(async (req,res) => {
  const file = files[req.url?.split('?')[0]];
  if (req.method !== 'GET' || !Array.isArray(file)) { res.writeHead(404); return res.end('Not found'); }
  try { const data = await readFile(path.join(__dirname,file[0])); res.writeHead(200, {'Content-Type':file[1], 'X-Content-Type-Options':'nosniff'}); res.end(data); } catch {res.writeHead(404);res.end('Not found');}
}).listen(Number(process.env.PORT || 8080), '127.0.0.1');
