const { cpSync, mkdirSync } = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname, 'dist');
mkdirSync(output, { recursive: true });
cpSync(path.join(__dirname, 'index.html'), path.join(output, 'index.html'));
cpSync(path.join(__dirname, 'src'), path.join(output, 'src'), { recursive: true });
