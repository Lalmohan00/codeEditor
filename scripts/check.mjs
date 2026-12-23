import { transform } from 'sucrase';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const { catalog, source } = await import(
  'data:text/javascript;base64,' +
    fs.readFileSync('lib/catalog.js').toString('base64')
);
assert.equal(catalog.length, 30);
for (const c of catalog) {
  const code = transform(source(c), {
    transforms: ['jsx', 'imports'],
    production: true,
  }).code;
  new Function('exports', 'require', code);
}
console.log('30 JSX examples compiled');
