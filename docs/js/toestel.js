// Verschillen tussen Android en iPhone (E36). We kijken naar wat het toestel kan, niet naar de naam.
export const kanTrillen = () => typeof navigator.vibrate === 'function';
/** iPhone of iPad, geopend in de browser in plaats van vanaf het beginscherm. */
export const moetInstalleren = () => navigator.standalone === false && navigator.maxTouchPoints > 1;

// Een iPhone laat geluid pas toe na een tik. Daarom maken we het klaar bij elke tik tijdens een workout.
let audio = null;
export function geluidKlaarmaken() {
  const Soort = window.AudioContext ?? window.webkitAudioContext;
  if (!Soort) return;
  try {
    // 'ambient' speelt samen met muziek van een andere app; in de stille stand zwijgt het.
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    audio ??= new Soort();
    if (audio.state !== 'running') audio.resume().catch(() => {});
  } catch (e) { console.warn('Geluid lukt niet', e); }
}
export function geluidStoppen() { const a = audio; audio = null; a?.close().catch(() => {}); }
/** Twee korte tonen. */
export function speelGeluid() {
  if (!audio) return;
  for (const [begin, toon] of [[0, 740], [0.22, 988]]) {
    const bron = audio.createOscillator(), sterkte = audio.createGain(), t = audio.currentTime + begin;
    bron.frequency.value = toon;
    sterkte.gain.setValueAtTime(0.0001, t);
    sterkte.gain.exponentialRampToValueAtTime(0.4, t + 0.02);
    sterkte.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    bron.connect(sterkte).connect(audio.destination);
    bron.start(t); bron.stop(t + 0.22);
  }
}
