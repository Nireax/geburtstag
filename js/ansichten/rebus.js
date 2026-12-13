// Stufe 3: Bilderrätsel. Jeder Teil wird mit den Buchstaben-Kacheln aus Stufe 1 gelöst.
import { konfetti } from '../effekte.js';
import { rateWort, neueRunde, tippe, loesche, tipp, pruefe, nachFehler, zeigeTippHinweis, benutzteTasten } from '../raten.js';
import { zeigeFehler } from './stufenintro.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function baustein(b) {
  if (b.bild) return `<span class="kachel"><img src="${b.bild}" alt=""></span>`;
  if (b.emoji) return `<span class="kachel emoji">${esc(b.emoji)}</span>`;
  return `<span class="wort">${esc(b.text)}</span>`;
}

// Geraten wird nur "loesung" (z. B. WAL), angezeigt wird das ganze Teilwort "wort" (z. B. WALD).
const teilwort = t => rateWort(t.wort || t.loesung);

function fortschritt(teile, nr) {
  return teile.map((t, i) => {
    const wort = teilwort(t);
    return i < nr ? `<b>${wort}</b>` : `<span>${'·'.repeat(wort.length)}</span>`;
  }).join(' ');
}

export async function zeige(wurzel, kontext) {
  let daten;
  try { daten = await kontext.daten(3); } catch (e) { return zeigeFehler(wurzel, e, kontext); }
  const { teile, ziel, zielzeile, bild } = daten;
  const nr = Math.min(kontext.stand.teil, teile.length);
  wurzel.classList.add('rebus');

  const ziel_html = `
    <div class="ziel">
      ${bild ? `<img class="zielbild in" src="${bild}" alt="">` : ''}
      <p class="titel in d1">${esc(ziel)}.</p>
      <p class="lead in d2">${esc(zielzeile)}</p>
      <button class="pill in d3" id="weiter">Weiter</button>
    </div>`;

  function zeigeZiel() {
    wurzel.classList.add('geloest');
    wurzel.querySelector('.inhalt').innerHTML = ziel_html;
    wurzel.querySelector('.fortschritt').innerHTML = teile.map(t => `<b>${teilwort(t)}</b>`).join('');
    wurzel.querySelector('#weiter').addEventListener('click',
      () => kontext.weiter({ ...kontext.stand, stufe: 4, schritt: 'drin', frei: [] }), { once: true });
  }

  wurzel.innerHTML = `
    <div class="kopf">
      <p class="zaehler">Stufe 3</p>
      <h1>Wohin geht’s?</h1>
      <p class="fortschritt" aria-label="Fortschritt">${fortschritt(teile, nr)}</p>
    </div>
    <div class="inhalt"></div>`;

  if (nr >= teile.length) return zeigeZiel();

  const teil = teile[nr];
  let r = neueRunde(rateWort(teil.loesung));
  let gesperrt = false;
  const inhalt = wurzel.querySelector('.inhalt');
  inhalt.innerHTML = `
    <p class="lead teilzahl">Rätsel ${nr + 1} von ${teile.length}</p>
    <div class="bausteine" aria-label="Bilderrätsel">${teil.bausteine.map(baustein).join('')}</div>
    <div class="panel">
      <div class="felder" style="--n:${r.wort.length}" aria-live="polite"></div>
      <div class="tasten"></div>
      <div class="aktionen"><button class="link" id="loeschen">Löschen</button><button class="pill" id="tipp">Tipp</button></div>
    </div>`;
  const felder = inhalt.querySelector('.felder');
  const tasten = inhalt.querySelector('.tasten');
  const tippKnopf = inhalt.querySelector('#tipp');

  function zeichne() {
    felder.innerHTML = Array.from({ length: r.wort.length }, (_, i) => {
      const e = r.eingabe[i];
      return `<div class="feld ${i === r.eingabe.length ? 'aktuell' : ''} ${e && e.tipp ? 'tipp' : ''}" style="--i:${i}">${e ? `<b>${e.buchstabe}</b>` : ''}</div>`;
    }).join('');
    const benutzt = benutzteTasten(r);
    tasten.innerHTML = r.tasten.map((c, i) =>
      `<button class="taste ${benutzt.has(i) ? 'benutzt' : ''}" data-i="${i}" aria-label="Buchstabe ${c}">${c}</button>`).join('');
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
      const letzter = nr + 1 >= teile.length;
      if (letzter) {
        setTimeout(() => { kontext.merke({ ...kontext.stand, teil: nr + 1 }); konfetti(); zeigeZiel(); }, 900);
      } else {
        setTimeout(() => kontext.weiter({ ...kontext.stand, teil: nr + 1 }), 1100);
      }
    }
  }

  tasten.addEventListener('click', e => {
    const b = e.target.closest('.taste');
    if (!b || gesperrt) return;
    r = tippe(r, Number(b.dataset.i)); nachEingabe();
  });
  inhalt.querySelector('#loeschen').addEventListener('click', () => { if (!gesperrt) { r = loesche(r); zeichne(); } });
  tippKnopf.addEventListener('click', () => { if (!gesperrt) { r = tipp(r); nachEingabe(); } });
  const tastatur = e => {
    if (!document.contains(tasten)) return document.removeEventListener('keydown', tastatur);
    if (gesperrt) return;
    if (e.key === 'Backspace') { r = loesche(r); zeichne(); return; }
    const c = e.key.toUpperCase();
    const benutzt = benutzteTasten(r);
    const i = r.tasten.findIndex((t, idx) => t === c && !benutzt.has(idx));
    if (i >= 0) { r = tippe(r, i); nachEingabe(); }
  };
  document.addEventListener('keydown', tastatur);
  zeichne();
}
