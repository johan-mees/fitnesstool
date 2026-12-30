// Zet de bestandslijst en een versie op basis van de inhoud in docs/sw.js.
// Uitvoeren na elke wijziging in docs/. Met --controle wordt alleen nagekeken.
// Een andere map meegeven kan ook; dat doet tools/testversie.cjs.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const docs = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? path.join(__dirname, '..', 'docs'), sw = path.join(docs, 'sw.js');
const lijst = fs.readdirSync(docs, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile()).map((d) => path.relative(docs, path.join(d.parentPath, d.name)).split(path.sep).join('/'))
  .filter((b) => !b.startsWith('.') && b !== 'sw.js' && !b.endsWith('.txt')).sort();
const oud = fs.readFileSync(sw, 'utf8');
const zet = (v, b) => oud.replace(/^const VERSIE = .*$/m, `const VERSIE = '${v}';`)
  .replace(/^const BESTANDEN = .*$/m, `const BESTANDEN = ${JSON.stringify(b)};`);
const hash = crypto.createHash('sha256').update(zet('', []));
for (const b of lijst) hash.update(b).update(fs.readFileSync(path.join(docs, b)));
const versie = hash.digest('hex').slice(0, 8);
const nieuw = zet(versie, ['./', ...lijst.filter((b) => b !== 'index.html')]);
if (process.argv.includes('--controle')) {
  if (oud !== nieuw) { console.error('docs/sw.js is verouderd: voer node tools/versie.cjs uit'); process.exit(1); }
} else fs.writeFileSync(sw, nieuw);
console.log(versie);
