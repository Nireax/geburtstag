// Stufe 2: Zahlenschloss mit drei Drehrädern (Tag, Monat, Uhrzeit).
import { konfetti, wenigerBewegung } from '../effekte.js';
import { MONATE, RAEDER, istGeloest, tippRad, startWerte } from '../zahlenschloss.js';
import { zeigeFehler } from './stufenintro.js';

const ZEILE = 40;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAME = { tag: 'Tag', monat: 'Monat', stunde: 'Uhrzeit' };
const beschriftung = (rad, v) => rad.id === 'monat' ? MONATE[v - 1] : rad.id === 'stunde' ? `${String(v).padStart(2, '0')}:00` : String(v);

export async function zeige(wurzel, kontext) {
  let daten;
  try { daten = await kontext.daten(2); } catch (e) { return zeigeFehler(wurzel, e, kontext); }
  const { hinweise, loesung, aufloesung } = daten;
  const sortiert = RAEDER.map(r => hinweise.find(h => h.rad === r.id));
  let fehler = 0, gesperrt = false;

  wurzel.classList.add('schloss');
  wurzel.innerHTML = `
    <div class="kopf">
      <p class="zaehler">Stufe 2</p>
      <h1>Wann geht’s los?</h1>
      <p class="lead">Stell das Schloss auf <b>Tag und Uhrzeit.</b></p>
    </div>
    <div class="schlossbild" aria-hidden="true">🔒</div>
    <div class="geknackt"><p class="titel">${esc(aufloesung.titel)}</p><p class="lead">${esc(aufloesung.text)}</p><button class="pill" id="weiter">Weiter</button></div>
    <div class="raetsel">
      <div class="hinweise">${sortiert.map(h => `
        <div class="hinweis">${h.bild ? `<img src="${h.bild}" alt="">` : ''}<p><b>${NAME[h.rad]}:</b> ${esc(h.text)}</p></div>`).join('')}
      </div>
      <div class="rad-titel" aria-hidden="true">${RAEDER.map(r => `<span>${NAME[r.id]}</span>`).join('')}</div>
      <div class="raeder">${RAEDER.map(r => `
        <div class="rad" role="listbox" aria-label="${NAME[r.id]}" tabindex="0"><div class="platz"></div><div class="platz"></div>${
          Array.from({ length: r.max - r.min + 1 }, (_, i) => `<div>${beschriftung(r, r.min + i)}</div>`).join('')
        }<div class="platz"></div><div class="platz"></div></div>`).join('')}
      </div>
      <div class="aktionen"><button class="link" id="tipp">Tipp</button><button class="pill" id="oeffnen">Öffnen</button></div>
    </div>`;

  const raeder = [...wurzel.querySelectorAll('.rad')];
  const raederBox = wurzel.querySelector('.raeder');
  const tippKnopf = wurzel.querySelector('#tipp');
  const lese = () => raeder.map((el, i) => RAEDER[i].min + Math.round(el.scrollTop / ZEILE));
  const stelle = (i, wert, sanft) => raeder[i].scrollTo({ top: (wert - RAEDER[i].min) * ZEILE, behavior: sanft && !wenigerBewegung() ? 'smooth' : 'auto' });
  const start = startWerte(loesung);
  requestAnimationFrame(() => start.forEach((w, i) => stelle(i, w, false)));

  // Tastatur: Pfeiltasten drehen das fokussierte Rad.
  raeder.forEach((el, i) => el.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const r = RAEDER[i], w = lese()[i] + (e.key === 'ArrowDown' ? 1 : -1);
    stelle(i, Math.min(r.max, Math.max(r.min, w)), true);
  }));

  function geloest() {
    gesperrt = true;
    wurzel.classList.add('offen');
    wurzel.querySelector('.schlossbild').textContent = '🔓';
    setTimeout(konfetti, 250);
    wurzel.querySelector('#weiter').addEventListener('click',
      () => kontext.weiter({ ...kontext.stand, stufe: 3, schritt: 'wohin', teil: 0 }), { once: true });
  }

  wurzel.querySelector('#oeffnen').addEventListener('click', () => {
    if (gesperrt) return;
    if (istGeloest(lese(), loesung)) return geloest();
    fehler++;
    raederBox.classList.remove('wackeln'); void raederBox.offsetWidth; raederBox.classList.add('wackeln');
    tippKnopf.classList.toggle('pulsiert', fehler >= 2);
  });

  tippKnopf.addEventListener('click', () => {
    if (gesperrt) return;
    const { werte, rad } = tippRad(lese(), loesung);
    if (rad < 0) return geloest();
    stelle(rad, werte[rad], true);
    raeder[rad].classList.add('getippt');
    setTimeout(() => raeder[rad].classList.remove('getippt'), 900);
  });
}
