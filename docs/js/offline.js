// Offline kopie en updates (E19, E20). Een update wacht zolang er een workout bezig is.
export async function startOffline(magBijwerken, meld) {
  if (!('serviceWorker' in navigator)) return meld('Offline gebruik wordt hier niet ondersteund', false);
  const sw = navigator.serviceWorker, hadVersie = !!sw.controller;
  let reg, herladen = false;
  sw.addEventListener('controllerchange', () => { if (hadVersie && !herladen) { herladen = true; location.reload(); } });
  const probeer = () => { if (hadVersie && reg?.waiting && magBijwerken()) reg.waiting.postMessage('activeer'); };
  try {
    reg = await sw.register('sw.js', { updateViaCache: 'none' });
    const volg = (w) => w?.addEventListener('statechange', probeer);
    volg(reg.installing);
    reg.addEventListener('updatefound', () => volg(reg.installing));
    probeer();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    await sw.ready;
    meld('Klaar voor offline gebruik', true);
  } catch { meld('Offline gebruik is nog niet klaar', false); }
  return probeer;
}
