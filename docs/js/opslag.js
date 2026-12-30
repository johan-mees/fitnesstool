// Opslag op de telefoon in IndexedDB (E16). Elke functie wacht tot de gegevens echt bewaard zijn.
import { DATABASE } from './omgeving.js';

const TABELLEN = ['workouts', 'notities', 'aanpassingen', 'instellingen'];

const belofte = (v) => new Promise((ok, nok) => { v.onsuccess = () => ok(v.result); v.onerror = () => nok(v.error); });

export async function openOpslag(naam = DATABASE) {
  const v = indexedDB.open(naam, 1);
  v.onupgradeneeded = () => {
    v.result.createObjectStore('workouts', { keyPath: 'id' });
    for (const t of TABELLEN.slice(1)) v.result.createObjectStore(t);
  };
  const db = await belofte(v);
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
  /** Alle waarden van een tabel als { sleutel: waarde }. */
  async function alles(tabel) {
    const s = db.transaction(tabel).objectStore(tabel);
    const [k, w] = await Promise.all([belofte(s.getAllKeys()), belofte(s.getAll())]);
    return Object.fromEntries(k.map((x, i) => [x, w[i]]));
  }
  const paren = (tabel) => ({
    alles: () => alles(tabel),
    lees: (k) => lees(tabel, (s) => s.get(k)),
    bewaar: (k, w) => schrijf(tabel, (s) => belofte(s.put(w, k))),
    verwijder: (k) => schrijf(tabel, (s) => belofte(s.delete(k))),
  });

  /** Vervangt alles in één keer: lukt er iets niet, dan verandert er niets (E17). */
  async function vervang({ workouts, ...rest }) {
    const t = db.transaction(['workouts', ...Object.keys(rest)], 'readwrite', { durability: 'strict' });
    const einde = new Promise((ok, nok) => { t.oncomplete = () => ok(); t.onabort = () => nok(t.error ?? new Error('Terugzetten afgebroken')); });
    einde.catch(() => {});
    try {
      t.objectStore('workouts').clear();
      for (const w of workouts) t.objectStore('workouts').add(w);
      for (const [tabel, waarden] of Object.entries(rest)) {
        t.objectStore(tabel).clear();
        for (const [k, w] of Object.entries(waarden)) t.objectStore(tabel).add(w, k);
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
    notities: paren('notities'),
    aanpassingen: paren('aanpassingen'),
    instellingen: paren('instellingen'),
    sluit: () => db.close(),
  };
}
