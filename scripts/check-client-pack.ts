import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { caseSchema } from '../src/server/cases/schema.ts';

const files = await readdir('dist/client', { recursive: true });
assert.ok(!files.some((name) => name.endsWith('.map')), 'Client sourcemap is present.');
const text = (await Promise.all(files.filter((name) => /\.(css|html|js|svg)$/.test(name))
  .map((name) => readFile(`dist/client/${name}`, 'utf8')))).join('\n');
const server = await readFile('dist/server/index.cjs','utf8');
const privateDir = 'src/server/cases/generated';
const docs = (await readdir(privateDir).catch((error: NodeJS.ErrnoException) => {
  if (error.code === 'ENOENT') return [];
  throw error;
})).filter((name) => name.endsWith('.json'));
if (process.argv.includes('--production')) assert.ok(docs.length >= 14);
for (const name of docs) {
  const data = caseSchema.parse(JSON.parse(await readFile(`${privateDir}/${name}`, 'utf8')));
  assert.ok(server.includes(data.brief.id), 'Private case omitted from the server bundle.');
  for (const value of [data.brief.id, data.brief.title, data.solution.explanation, ...data.evidence.map((record) => record.transcript)]) {
    assert.ok(!text.includes(value), 'A private case text value is embedded in the client.');
  }
}
console.log(`Inspected ${files.length} client artifacts against ${docs.length} private cases, with server presence confirmed.`);
