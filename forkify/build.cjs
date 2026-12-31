const { cpSync, mkdirSync } = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
mkdirSync(output, {recursive:true});
cpSync(path.join(__dirname,'src'),output,{recursive:true,filter:p=>!p.endsWith('.DS_Store')});
