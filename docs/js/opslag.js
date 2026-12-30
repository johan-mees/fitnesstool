// Opslag op de telefoon in IndexedDB (E16). Elke functie wacht tot de gegevens echt bewaard zijn.
import { DATABASE } from './omgeving.js';
import { zetOm } from './omzetten.js';

const VERSIE = 2;
const LIJSTEN = ['workouts', 'oefeningen', 'sessies', 'programma']; // records met een eigen id

const belofte = (v) => new Promise((ok, nok) => { v.onsuccess = () => ok(v.result); v.onerror = () => nok(v.error); });
/** Alle waarden van een tabel als { sleutel: waarde }. */
async function perSleutel(s) {
  const [k, w] = await Promise.all([belofte(s.getAllKeys()), belofte(s.getAll())]);
  return Object.fromEntries(k.map((x, i) => [x, w[i]]));
}

/** Van het vaste schema naar een eigen programma (E25). Loopt helemaal in de transactie `t`: mislukt er iets, dan verandert er niets. */
async function werkBij(db, t, van) {
  for (const naam of van < 1 ? LIJSTEN : LIJSTEN.slice(1)) db.createObjectStore(naam, { keyPath: 'id' });
  if (van < 1) db.createObjectStore('instellingen');
  const oud = van < 1 ? { workouts: [], notities: {}, aanpassingen: {} } : {
    workouts: await belofte(t.objectStore('workouts').getAll()),
    notities: await perSleutel(t.objectStore('notities')),
    aanpassingen: await perSleutel(t.objectStore('aanpassingen')),
  };
  const nieuw = zetOm(oud);
  for (const w of nieuw.workouts) t.objectStore('workouts').put(w);
  for (const o of nieuw.oefeningen) t.objectStore('oefeningen').add(o);
  for (const s of nieuw.sessies) t.objectStore('sessies').add(s);
  t.objectStore('programma').add(nieuw.programma);
  if (van === 1) for (const naam of ['notities', 'aanpassingen']) db.deleteObjectStore(naam);
}

export async function openOpslag(naam = DATABASE) {
  const v = indexedDB.open(naam, VERSIE);
  let fout;
  v.onupgradeneeded = (e) => {
    const t = v.transaction;
    werkBij(v.result, t, e.oldVersion).catch((x) => { fout = x; try { t.abort(); } catch { /* al afgebroken */ } });
  };
  const db = await belofte(v).catch((e) => { throw fout ?? e; });
  // Laat een nieuwere versie van de app in een ander venster de database bijwerken.
  db.onversionchange = () => db.close();

  const lees = (tabel, doe) => belofte(doe(db.transaction(tabel).objectStore(tabel)));
  async function schrijf(tabel, doe) {
    const t = db.transaction(tabel, 'readwrite', { durability: 'strict' });
    const einde = new Promise((ok, nok) => { t.oncomplete = () => ok(); t.onabort = () => nok(t.error ?? new Error('Bewaren afgebroken')); });
    einde.catch(() => {});
    try { await doe(t.objectStore(tabel)); }
    catch (e) { try { t.abort(); } catch { /* al afgebroken */ } throw e; }
    return einde;
  }
  const paren = (tabel) => ({
    alles: () => perSleutel(db.transaction(tabel).objectStore(tabel)),
    lees: (k) => lees(tabel, (s) => s.get(k)),
    bewaar: (k, w) => schrijf(tabel, (s) => belofte(s.put(w, k))),
    verwijder: (k) => schrijf(tabel, (s) => belofte(s.delete(k))),
  });

  const lijst = (tabel) => ({
    alles: () => lees(tabel, (s) => s.getAll()),
    bewaar: (x) => schrijf(tabel, (s) => belofte(s.put(x))),
    verwijder: (id) => schrijf(tabel, (s) => belofte(s.delete(id))),
  });

  /** Vervangt alles in één keer: lukt er iets niet, dan verandert er niets (E17). */
  async function vervang({ workouts, oefeningen, sessies, programma }) {
    const t = db.transaction(LIJSTEN, 'readwrite', { durability: 'strict' });
    const einde = new Promise((ok, nok) => { t.oncomplete = () => ok(); t.onabort = () => nok(t.error ?? new Error('Terugzetten afgebroken')); });
    einde.catch(() => {});
    try {
      for (const [tabel, waarden] of Object.entries({ workouts, oefeningen, sessies, programma: programma ? [programma] : [] })) {
        t.objectStore(tabel).clear();
        for (const x of waarden) t.objectStore(tabel).add(x);
      }
    } catch (e) { try { t.abort(); } catch { /* al afgebroken */ } throw e; }
    return einde;
  }

  return {
    vervang,
    workouts: {
      alles: () => lees('workouts', (s) => s.getAll()),
      lees: (id) => lees('workouts', (s) => s.get(id)),
      bezig: async () => (await lees('workouts', (s) => s.getAll())).find((w) => w.status === 'bezig') ?? null,
      /** Er kan hoogstens één workout bezig zijn; een tweede wordt geweigerd. */
      bewaar: (w) => schrijf('workouts', async (s) => {
        if (w.status === 'bezig' && (await belofte(s.getAll())).some((x) => x.status === 'bezig' && x.id !== w.id)) throw new Error('Er is al een workout bezig');
        await belofte(s.put(w));
      }),
      verwijder: (id) => schrijf('workouts', (s) => belofte(s.delete(id))),
    },
    oefeningen: lijst('oefeningen'),
    sessies: lijst('sessies'),
    programma: { ...lijst('programma'), lees: async () => (await lees('programma', (s) => s.getAll()))[0] ?? null },
    instellingen: paren('instellingen'),
    sluit: () => db.close(),
  };
}
