// Vérifie l'installation et le mode hors ligne : node --test tests/hors-ligne.mjs
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
const lire = (f) => fs.readFileSync(new URL('../' + f, import.meta.url));
const fichiers = [...lire('sw.js').toString().match(/FILES = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const icones = JSON.parse(lire('manifest.webmanifest')).icons;

test('chaque fichier du mode hors ligne existe', () => {
  for (const f of fichiers) assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), f);
});
test('chaque fichier utilisé par la page est disponible hors ligne', () => {
  const utilises = [...lire('index.html').toString().matchAll(/(?:src|href)="(?!data:)([^"]+)"/g)].map((m) => m[1]);
  assert.ok(utilises.length > 8);
  for (const f of [...utilises, ...icones.map((i) => i.src)]) assert.ok(fichiers.includes(f), f);
});
test('les icônes ont la taille annoncée', () => {
  for (const i of icones) { const png = lire(i.src); assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), i.sizes); }
});
