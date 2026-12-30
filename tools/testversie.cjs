// Maakt van docs/ een testversie met eigen naam, icoon, database en offline kopie.
// Gebruik: node tools/testversie.cjs <map>, bijvoorbeeld de repository fitnessapp. Alleen <map>/docs wordt vervangen.
//
// Beide versies staan voor de browser op dezelfde website. Hun namen mogen dus nooit overlappen:
// de echte app wist kopieën die met 'fitnesstool-app-' beginnen en de database 'fitnesstool-test'.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const wortel = path.join(__dirname, '..'), doel = process.argv[2] && path.resolve(process.argv[2]);
if (!doel || doel === wortel || !fs.existsSync(doel)) { console.error('Geef een bestaande map voor de testversie'); process.exit(1); }

const docs = path.join(doel, 'docs');
fs.rmSync(docs, { recursive: true, force: true });
fs.cpSync(path.join(wortel, 'docs'), docs, { recursive: true });
fs.cpSync(path.join(__dirname, 'test-iconen'), path.join(docs, 'icons'), { recursive: true });
fs.writeFileSync(path.join(docs, 'js/omgeving.js'), `// Testversie, gemaakt door tools/testversie.cjs.
export const TEST = true;
export const DATABASE = 'fitnessapp';
export const BESTAND = 'fitness-TEST';
`);
const vervang = (bestand, ...paren) => {
  const f = path.join(docs, bestand);
  let s = fs.readFileSync(f, 'utf8');
  for (const [van, naar] of paren) {
    if (!s.includes(van)) throw new Error(`${bestand}: "${van}" niet gevonden`);
    s = s.replace(van, naar);
  }
  fs.writeFileSync(f, s);
};
vervang('sw.js', ["PREFIX = 'fitnesstool-app-'", "PREFIX = 'fitnessapp-test-'"]);
// Chrome leest id vanaf het begin van het adres: './' geeft dus voor beide apps hetzelfde. Met een eigen id zijn ze naast elkaar te installeren.
vervang('manifest.webmanifest', ['"id": "./"', '"id": "/fitnessapp/"'], ['"name": "Fitnesstool"', '"name": "Fitness TEST"'], ['"short_name": "Fitness"', '"short_name": "Fitness TEST"']);
vervang('index.html', ['<title>Fitnesstool', '<title>Fitness TEST'], ['app-title" content="Fitness"', 'app-title" content="Fitness TEST"']);
execFileSync('node', [path.join(__dirname, 'versie.cjs'), docs], { stdio: 'inherit' });
