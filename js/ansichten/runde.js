import { kerzenHtml, konfetti, wenigerBewegung } from '../effekte.js';
import { rateWort, neueRunde, tippe, loesche, tipp, pruefe, nachFehler, zeigeTippHinweis, benutzteTasten } from '../raten.js';

const RUNDEN = 6;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function zeige(wurzel, kontext) {
  const { inhalt, stand } = kontext;
  const nr = stand.runde;
  const person = inhalt.personen[nr];
  let r = neueRunde(rateWort(person.anzeige));
  let gesperrt = false;

  wurzel.classList.add('runde');
  wurzel.innerHTML = `
    <div id="kerzen">${kerzenHtml(RUNDEN, nr, nr)}</div>
    <div class="kopf">
      <p class="zaehler">Runde ${nr + 1} von ${RUNDEN}</p>
      <h1>Wer ist gesucht?</h1>
      <p class="lead">Vier Hinweise. <b>Eine Person.</b></p>
    </div>
    <div class="buehne kommt" aria-label="Vier Hinweisbilder">
      ${person.bilder.map((b, i) => `<button class="bild" aria-label="Hinweis ${i + 1} vergrößern"><img src="${b}" alt="Hinweis ${i + 1}"></button>`).join('')}
      <div class="aufloesung"><div><p class="name">${esc(person.anzeige)}.</p><p class="spruch">${esc(person.spruchRichtig)}</p></div></div>
    </div>
    <div class="panel">
      <div class="felder" style="--n:${r.wort.length}" aria-live="polite"></div>
      <div class="tasten"></div>
      <div class="aktionen"><button class="link" id="loeschen">Löschen</button><button class="pill" id="tipp">Tipp</button></div>
    </div>`;

  const buehne = wurzel.querySelector('.buehne');
  const felder = wurzel.querySelector('.felder');
  const tasten = wurzel.querySelector('.tasten');
  const tippKnopf = wurzel.querySelector('#tipp');

  wurzel.querySelectorAll('.bild').forEach((b, i) => b.style.transitionDelay = `${i * 70}ms`);
  requestAnimationFrame(() => requestAnimationFrame(() => buehne.classList.remove('kommt')));
  setTimeout(() => wurzel.querySelectorAll('.bild').forEach(b => b.style.transitionDelay = ''), 1200);

  function zeichneFelder() {
    felder.innerHTML = Array.from({ length: r.wort.length }, (_, i) => {
      const e = r.eingabe[i];
      return `<div class="feld ${i === r.eingabe.length ? 'aktuell' : ''} ${e && e.tipp ? 'tipp' : ''}" style="--i:${i}">${e ? `<b>${e.buchstabe}</b>` : ''}</div>`;
    }).join('');
  }
  function zeichneTasten() {
    const benutzt = benutzteTasten(r);
    tasten.innerHTML = r.tasten.map((c, i) =>
      `<button class="taste ${benutzt.has(i) ? 'benutzt' : ''}" data-i="${i}" aria-label="Buchstabe ${c}">${c}</button>`).join('');
  }
  function zeichne() {
    zeichneFelder(); zeichneTasten();
    tippKnopf.classList.toggle('pulsiert', zeigeTippHinweis(r));
  }

  function nachEingabe() {
    zeichne();
    const ergebnis = pruefe(r);
    if (ergebnis === 'falsch') {
      gesperrt = true;
      felder.classList.add('falsch', 'wackeln');
      setTimeout(() => { felder.classList.remove('falsch', 'wackeln'); r = nachFehler(r); zeichne(); gesperrt = false; }, 650);
    } else if (ergebnis === 'richtig') {
      gesperrt = true;
      felder.classList.add('richtig');
      setTimeout(() => {
        buehne.classList.add('geloest');
        wurzel.querySelector('#kerzen').innerHTML = kerzenHtml(RUNDEN, nr + 1, nr + 1);
        konfetti();
      }, 350);
      setTimeout(() => buehne.classList.add('geht'), wenigerBewegung() ? 2600 : 2600);
      setTimeout(() => {
        kontext.weiter(nr + 1 < RUNDEN ? { ...stand, schritt: 'runde', runde: nr + 1 } : { ...stand, schritt: 'auswahl', runde: nr });
      }, 2900);
    }
  }

  tasten.addEventListener('click', e => {
    const b = e.target.closest('.taste');
    if (!b || gesperrt) return;
    r = tippe(r, Number(b.dataset.i)); nachEingabe();
  });
  buehne.addEventListener('click', e => {
    const b = e.target.closest('.bild');
    if (!b || buehne.classList.contains('geloest')) return;
    const gross = document.createElement('div');
    gross.className = 'lupe';
    gross.setAttribute('role', 'dialog');
    gross.setAttribute('aria-label', 'Hinweisbild, antippen zum Schließen');
    gross.innerHTML = `<img src="${b.querySelector('img').src}" alt="">`;
    const zu = () => { gross.classList.add('weg'); setTimeout(() => gross.remove(), 220); document.removeEventListener('keydown', esc2); };
    const esc2 = ev => { if (ev.key === 'Escape') zu(); };
    gross.addEventListener('click', zu);
    document.addEventListener('keydown', esc2);
    document.body.appendChild(gross);
  });
  wurzel.querySelector('#loeschen').addEventListener('click', () => { if (!gesperrt) { r = loesche(r); zeichne(); } });
  tippKnopf.addEventListener('click', () => { if (!gesperrt) { r = tipp(r); nachEingabe(); } });
  const tastatur = e => {
    if (!document.contains(wurzel)) return document.removeEventListener('keydown', tastatur);
    if (gesperrt || document.querySelector('.lupe')) return;
    if (e.key === 'Backspace') { r = loesche(r); zeichne(); return; }
    const c = e.key.toUpperCase();
    const benutzt = benutzteTasten(r);
    const i = r.tasten.findIndex((t, idx) => t === c && !benutzt.has(idx));
    if (i >= 0) { r = tippe(r, i); nachEingabe(); }
  };
  document.addEventListener('keydown', tastatur);
  zeichne();
}
