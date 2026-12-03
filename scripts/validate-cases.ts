import { access, readdir, readFile } from 'node:fs/promises';
import { caseSchema } from '../src/server/cases/schema.ts';

const directories = ['src/server/cases/public', 'src/server/cases/generated'];
const seen = new Set<string>();
let count = 0;
const daily = new Set<string>();
for (const folder of directories) {
  const entries = await readdir(folder).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT' && folder.endsWith('/generated')) return [];
    throw error;
  });
  for (const entry of entries.filter((name) => name.endsWith('.json')).sort()) {
    const path = `${folder}/${entry}`;
    const result = caseSchema.safeParse(JSON.parse(await readFile(path, 'utf-8')));
    if (!result.success) {
      console.error(path, result.error.issues.map(({ path, message }) => ({ path, message })));
      process.exitCode = 1;
      continue;
    }
    const { brief, evidence } = result.data;
    const key = `${brief.id}@${brief.version}`;
    if (seen.has(key)) {
      console.error(`Duplicate case version: ${key}`);
      process.exitCode = 1;
    }
    seen.add(key);
    for (const record of evidence) if (record.asset) await access(`public${record.asset.path}`);
    if (folder.endsWith('/generated')) daily.add(brief.id);
    count++;
  }
}
if (process.argv.includes('--production') && daily.size < 14) {
  console.error('The production build needs at least 14 private case versions.');
  process.exitCode = 1;
}
console.log(`${count} case versions valid, including ${daily.size} distinct private production cases.`);
