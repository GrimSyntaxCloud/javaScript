const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {spawnSync} = require('node:child_process');
test('original module exercise imports and executes against current JS engine', () => {
  const out=spawnSync(process.execPath,['src/js/index.js'],{encoding:'utf8'});
  assert.equal(out.status,0,out.stderr);
  assert.match(out.stdout,/imported module/);
  assert.match(out.stdout,/199 from another module/);
});
test('build copies original HTML and references browser ES module',()=>{
  const out=spawnSync(process.execPath,['build.cjs'],{encoding:'utf8'});assert.equal(out.status,0,out.stderr);
  assert.match(fs.readFileSync('dist/index.html','utf8'),/type="module" src="js\/index.js"/);
  assert.equal(fs.readFileSync('dist/js/index.js','utf8'),fs.readFileSync('src/js/index.js','utf8'));
});
