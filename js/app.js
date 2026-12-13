import { entschluesseln } from './krypto.js';
import { ladeStand, speichereStand, nachEntsperren, STARTSTAND } from './stand.js';
import { ladeTeil } from './stufen.js';

// Die Versionsnummer aus index.html (app.js?v=…) auch an die Ansichten hängen,
// damit das Handy nach einer Änderung keine alten Ansichten aus dem Zwischenspeicher nimmt.
const VERSION = new URL(import.meta.url).search;
const wurzel = document.getElementById('app');
// Zum Testen: ?neu in der Adresse setzt den gespeicherten Fortschritt zurück.
if (new URLSearchParams(location.search).has('neu')) {
  speichereStand(STARTSTAND);
  history.replaceState(null, '', location.pathname);
}
let stand = ladeStand();
let inhalt = null;
let startcode = null; // nur im Arbeitsspeicher, nie gespeichert
const geladen = new Map();
const umschlag = fetch('stufe1.enc', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('fehlt'); return r.json(); });

const kontext = {
  get inhalt() { return inhalt; },
  get stand() { return stand; },
  async entsperren(code) {
    inhalt = await entschluesseln(await umschlag, code);
    startcode = code;
    return inhalt.begruessung;
  },
  // Inhalt einer Stufe (1–4 oder 'tickets'); einmal geladen, dann aus dem Speicher.
  daten(teil) {
    if (teil === 1) return Promise.resolve(inhalt);
    if (!geladen.has(teil)) {
      const p = ladeTeil(teil, startcode);
      p.catch(() => geladen.delete(teil));
      geladen.set(teil, p);
    }
    return geladen.get(teil);
  },
  weiterNachEntsperren() { kontext.weiter(nachEntsperren(stand)); },
  weiter(neu) { stand = neu; speichereStand(stand); wechsel(); },
  merke(neu) { stand = neu; speichereStand(stand); }
};

async function zeigeAnsicht() {
  const name = inhalt ? (stand.schritt === 'start' ? 'intro' : stand.schritt) : 'start';
  const modul = await import(`./ansichten/${name}.js${VERSION}`);
  const ansicht = document.createElement('section');
  ansicht.className = 'ansicht';
  ansicht.dataset.ansicht = name;
  wurzel.replaceChildren(ansicht);
  window.scrollTo(0, 0);
  modul.zeige(ansicht, kontext);
}

function wechsel() {
  const alt = wurzel.firstElementChild;
  if (!alt) return zeigeAnsicht();
  alt.classList.add('geht');
  setTimeout(zeigeAnsicht, 320);
}

zeigeAnsicht();
