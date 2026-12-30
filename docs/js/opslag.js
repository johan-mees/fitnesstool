// Opslag op de telefoon in IndexedDB (E16). Elke functie wacht tot de gegevens echt bewaard zijn.
import { DATABASE } from './omgeving.js';
import { zetOm } from './omzetten.js';

const VERSIE = 3;
const MAX_STAPPEN = 20; // zo ver kun je terug (E38)
const LIJSTEN = ['workouts', 'oefeningen', 'sessies', 'programma']; // records met een eigen id

const belofte = (v) => new Promise((ok, nok) => { v.onsuccess = () => ok(v.result); v.onerror = () => nok(v.error); });
/** Alle waarden van een tabel als { sleutel: waarde }. */
async function perSleutel(s) {
  const [k, w] = await Promise.all([belofte(s.getAllKeys()), belofte(s.getAll())]);
  return Object.fromEntries(k.map((x, i) => [x, w[i]]));
}

/** Van het vaste schema naar een eigen programma (E25). Loopt helemaal in de transactie `t`: mislukt er iets, dan verandert er niets. */
async function werkBij(db, t, van) {
  for (const naam of van < 1 ? LIJSTEN : van < 2 ? LIJSTEN.slice(1) : []) db.createObjectStore(naam, { keyPath: 'id' });
  if (van < 1) db.createObjectStore('instellingen');
  db.createObjectStore('ongedaan', { keyPath: 'id', autoIncrement: true });
  if (van !== 1) return; // een nieuwe gebruiker begint leeg (E24)
  const nieuw = zetOm({
    workouts: await belofte(t.objectStore('workouts').getAll()),
    notities: await perSleutel(t.objectStore('notities')),
    aanpassingen: await perSleutel(t.objectStore('aanpassingen')),
  });
  for (const w of nieuw.workouts) t.objectStore('workouts').put(w);
  for (const o of nieuw.oefeningen) t.objectStore('oefeningen').add(o);
  for (const s of nieuw.sessies) t.objectStore('sessies').add(s);
  t.objectStore('programma').add(nieuw.programma);
  for (const naam of ['notities', 'aanpassingen']) db.deleteObjectStore(naam);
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
  /** `doe` krijgt een functie die een tabel geeft. Lukt er iets niet, dan verandert er niets. */
  async function schrijf(tabellen, doe) {
    const t = db.transaction(tabellen, 'readwrite', { durability: 'strict' });
    const einde = new Promise((ok, nok) => { t.oncomplete = () => ok(); t.onabort = () => nok(t.error ?? new Error('Bewaren afgebroken')); });
    einde.catch(() => {});
    let uit;
    try { uit = await doe((naam) => t.objectStore(naam)); }
    // Is de telefoon vol, dan breekt de browser zelf af en is de eerste fout niet altijd die reden (E56).
    catch (e) { const vol = t.error?.name === 'QuotaExceededError' && t.error; try { t.abort(); } catch { /* al afgebroken */ } throw vol || e; }
    await einde;
    return uit;
  }
  const paren = (tabel) => ({
    alles: () => perSleutel(db.transaction(tabel).objectStore(tabel)),
    lees: (k) => lees(tabel, (s) => s.get(k)),
    bewaar: (k, w) => schrijf(tabel, (t) => belofte(t(tabel).put(w, k))),
    verwijder: (k) => schrijf(tabel, (t) => belofte(t(tabel).delete(k))),
  });

  const lijst = (tabel) => ({
    alles: () => lees(tabel, (s) => s.getAll()),
    bewaar: (x) => schrijf(tabel, (t) => belofte(t(tabel).put(x))),
    verwijder: (id) => schrijf(tabel, (t) => belofte(t(tabel).delete(id))),
  });

  const nietBezig = async (t) => { if ((await belofte(t('workouts').getAll())).some((w) => w.status === 'bezig')) throw new Error('Rond eerst je workout af'); };
  /**
   * Bewaart een wijziging samen met de stap om ze ongedaan te maken (E38).
   * `zet` en `weg` zijn per tabel records en id's. Opeenvolgende wijzigingen met dezelfde `sleutel` vormen één stap.
   */
  const pas = ({ tekst, tijd, sleutel = null, zet = {}, weg = {}, instellingen = {} }) => schrijf([...LIJSTEN, 'instellingen', 'ongedaan'], async (t) => {
    await nietBezig(t);
    const oud = {}, oudeInstellingen = {};
    for (const tabel of LIJSTEN) {
      const s = t(tabel);
      oud[tabel] = [];
      for (const x of zet[tabel] ?? []) { oud[tabel].push([x.id, await belofte(s.get(x.id)) ?? null]); s.put(x); }
      for (const id of weg[tabel] ?? []) { oud[tabel].push([id, await belofte(s.get(id)) ?? null]); s.delete(id); }
    }
    for (const [k, w] of Object.entries(instellingen)) { oudeInstellingen[k] = await belofte(t('instellingen').get(k)); t('instellingen').put(w, k); }
    const stappen = await belofte(t('ongedaan').getAll()), laatste = stappen.at(-1);
    if (sleutel && laatste?.sleutel === sleutel) {
      for (const tabel of LIJSTEN) laatste.oud[tabel].push(...oud[tabel].filter(([id]) => !laatste.oud[tabel].some(([x]) => x === id)));
      t('ongedaan').put({ ...laatste, tekst, tijd });
    } else {
      t('ongedaan').add({ tekst, tijd, sleutel, oud, instellingen: oudeInstellingen });
      for (const x of stappen.slice(0, Math.max(0, stappen.length + 1 - MAX_STAPPEN))) t('ongedaan').delete(x.id);
    }
  });
  /** Draait de laatste stap terug en geeft de beschrijving ervan. */
  const draaiTerug = () => schrijf([...LIJSTEN, 'instellingen', 'ongedaan'], async (t) => {
    await nietBezig(t);
    const stap = (await belofte(t('ongedaan').getAll())).at(-1);
    if (!stap) return null;
    for (const [tabel, l] of Object.entries(stap.oud)) for (const [id, x] of l) { if (x) t(tabel).put(x); else t(tabel).delete(id); }
    for (const [k, w] of Object.entries(stap.instellingen)) { if (w === undefined) t('instellingen').delete(k); else t('instellingen').put(w, k); }
    t('ongedaan').delete(stap.id);
    return stap.tekst;
  });
  /** Vervangt alles in één keer door de inhoud van een back-up (E17). */
  async function vervang({ programma, ...inhoud }, stap) {
    const zet = { ...inhoud, programma: programma ? [programma] : [] }, weg = {};
    for (const tabel of LIJSTEN) weg[tabel] = (await lees(tabel, (s) => s.getAllKeys())).filter((id) => !zet[tabel].some((x) => x.id === id));
    return pas({ ...stap, zet, weg });
  }

  /** Wist alles, ook wat ongedaan gemaakt kan worden (E39). */
  const wisAlles = () => schrijf([...LIJSTEN, 'instellingen', 'ongedaan'], async (t) => {
    await nietBezig(t);
    for (const tabel of [...LIJSTEN, 'instellingen', 'ongedaan']) t(tabel).clear();
  });

  return {
    pas, draaiTerug, vervang, wisAlles,
    stappen: () => lees('ongedaan', (s) => s.getAll()),
    workouts: {
      alles: () => lees('workouts', (s) => s.getAll()),
      lees: (id) => lees('workouts', (s) => s.get(id)),
      bezig: async () => (await lees('workouts', (s) => s.getAll())).find((w) => w.status === 'bezig') ?? null,
      /** Er kan hoogstens één workout bezig zijn. Trainen wist wat ongedaan gemaakt kan worden: verder terug zou de workout beschadigen. */
      bewaar: (w) => schrijf(['workouts', 'ongedaan'], async (t) => {
        const s = t('workouts');
        if (w.status === 'bezig' && (await belofte(s.getAll())).some((x) => x.status === 'bezig' && x.id !== w.id)) throw new Error('Er is al een workout bezig');
        await belofte(s.put(w));
        t('ongedaan').clear();
      }),
      verwijder: (id) => schrijf('workouts', (t) => belofte(t('workouts').delete(id))),
    },
    oefeningen: lijst('oefeningen'),
    sessies: lijst('sessies'),
    programma: { ...lijst('programma'), lees: async () => (await lees('programma', (s) => s.getAll()))[0] ?? null },
    instellingen: paren('instellingen'),
    sluit: () => db.close(),
  };
}
