// Gespielter Absturz für den Rubbellos-Gag: Bild flackert, Text zerfällt, alles friert ein,
// dann eine schlichte Fehlerseite im Stil des Browsers mit „Neu laden“.
import { wenigerBewegung } from './effekte.js';

const MUELL = '█▓▒░#%&@$§?¿¤■□▪';
const warte = ms => new Promise(r => setTimeout(r, ms));

function zerfallen(wurzel, anteil) {
  const lauf = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT);
  for (let n = lauf.nextNode(); n; n = lauf.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    n.nodeValue = [...n.nodeValue].map(c => c !== ' ' && Math.random() < anteil ? MUELL[(Math.random() * MUELL.length) | 0] : c).join('');
  }
}

function stoerbalken(wurzel) {
  const ebene = document.createElement('div');
  ebene.className = 'stoerbalken';
  ebene.innerHTML = Array.from({ length: 9 }, () => {
    const farbe = ['#ff2d55', '#30d158', '#0a84ff', '#f5f5f7', '#000'][(Math.random() * 5) | 0];
    return `<i style="top:${(Math.random() * 100).toFixed(1)}%;height:${(2 + Math.random() * 18).toFixed(0)}px;background:${farbe};animation-delay:${(Math.random() * .4).toFixed(2)}s"></i>`;
  }).join('');
  wurzel.appendChild(ebene);
}

const FEHLERSEITE = `
  <div class="fs-inhalt">
    <svg class="fs-symbol" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 16v22" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="47" r="3.2" fill="currentColor"/></svg>
    <h2>Es ist ein Problem aufgetreten</h2>
    <p>Diese Webseite wurde neu geladen, weil ein Problem aufgetreten ist.</p>
    <button type="button" class="fs-knopf">Neu laden</button>
  </div>`;

export async function absturz(wurzel, { gemerkt, neuLaden }) {
  await warte(1400); // Hauptgewinn kurz genießen lassen
  if (!wenigerBewegung()) {
    wurzel.classList.add('stoerung');
    stoerbalken(wurzel);
    for (const anteil of [.04, .08, .15, .3]) { zerfallen(wurzel, anteil); await warte(320); }
    wurzel.classList.add('eingefroren');
    await warte(800);
  }
  gemerkt();
  wurzel.querySelector('.stoerbalken')?.remove();
  const seite = document.createElement('div');
  seite.className = 'fehlerseite';
  seite.setAttribute('role', 'alertdialog');
  seite.innerHTML = '<div class="fs-schwarz"></div>';
  document.body.appendChild(seite);
  await warte(500);
  seite.innerHTML = FEHLERSEITE;
  const knopf = seite.querySelector('.fs-knopf');
  knopf.focus();
  knopf.addEventListener('click', async () => {
    seite.innerHTML = '<div class="fs-laden" aria-label="Lädt"></div>';
    await warte(700);
    seite.remove();
    neuLaden();
  }, { once: true });
}
