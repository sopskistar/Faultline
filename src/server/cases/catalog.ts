import { caseSchema, type CaseDefinition } from './schema';

const samples = import.meta.glob('./public/*.json', { eager: true, import: 'default' });
const production = import.meta.glob('./generated/*.json', { eager: true, import: 'default' });

function readCases(pack: Record<string, unknown>) {
  return Object.entries(pack).sort(([left], [right]) => left.localeCompare(right))
    .map(([, document]) => caseSchema.parse(document));
}

export const practiceCase = readCases(samples)[0];
const allProductionVersions = readCases(production);
const currentById = new Map<string, CaseDefinition>();
for (const definition of allProductionVersions) {
  const saved = currentById.get(definition.brief.id);
  if (!saved || definition.brief.version > saved.brief.version) currentById.set(definition.brief.id, definition);
}
export const productionCases = [...currentById.values()];
const versions = new Map<string, CaseDefinition>();
for (const entry of [practiceCase, ...allProductionVersions]) {
  if (!entry) continue;
  const key = `${entry.brief.id}@${entry.brief.version}`;
  if (versions.has(key)) throw Error('Duplicate case version in the server pack.');
  versions.set(key, entry);
}

export function findCase(id: string, version: number) {
  return versions.get(`${id}@${version}`);
}
