import { neueAuswahl, antippen, kannBestaetigen, PLAETZE } from '../auswahl.js';
import { ZWEIFEL, frage } from '../zweifel.js';

const HAKEN = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SCHLOSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#f5f5f7"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#f5f5f7" stroke-width="2"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const neuStarten = el => { el.classList.remove('wackeln', 'huepfen'); void el.offsetWidth; };

export function zeige(wurzel, kontext) {
  const { inhalt, stand } = kontext;
  const personen = inhalt.personen;
  const basis = neueAuswahl(personen);
  const gueltig = stand.gewaehlt.filter(id => personen.some(p => p.id === id && p.rolle !== 'gesperrt' && p.id !== basis.fest));
  let auswahl = { ...basis, gewaehlt: gueltig.slice(0, PLAETZE) };
  const reihenfolge = [personen.find(p => p.id === auswahl.fest), ...personen.filter(p => p.id !== auswahl.fest)];
  let vollTimer;
  let aus = (stand.aus || []).filter(id => personen.some(p => p.id === id && p.rolle === 'gesperrt'));

  wurzel.classList.add('auswahl');
  wurzel.innerHTML = `
    <div class="kopf">
      <h1 class="in">Wer kommt mit?</h1>
      <p class="lead in d1">Vier Tickets. <b>Du bist gesetzt.</b></p>
      <div class="zaehlwerk in d2" aria-live="polite"><span class="zahl"></span></div>
      <p class="voll-hinweis">Alle Plätze sind vergeben.</p>
    </div>
    <div class="karten">
      ${reihenfolge.map((p, i) => `
        <button class="karte in ${p.id === auswahl.fest ? 'fest' : ''} ${aus.includes(p.id) ? 'zu' : ''}" data-id="${esc(p.id)}" style="animation-delay:${0.12 + i * 0.05}s" aria-label="${esc(p.anzeige)}">
          <div class="portrait"><img src="${p.portrait}" alt="">
            ${p.id === auswahl.fest ? `<span class="gesetzt">Gesetzt</span><span class="marke">${HAKEN}</span>` : `<span class="marke">${HAKEN}</span><span class="schloss">${SCHLOSS}</span>`}
          </div>
          <p class="name">${esc(p.anzeige)}</p>
        </button>`).join('')}
    </div>
    <div class="leiste"><button class="pill" id="bestaetigen">Bestätigen</button></div>`;

  const zaehlwerk = wurzel.querySelector('.zaehlwerk');
  const vollHinweis = wurzel.querySelector('.voll-hinweis');
  const knopf = wurzel.querySelector('#bestaetigen');

  function zeichne() {
    zaehlwerk.innerHTML = Array.from({ length: PLAETZE }, (_, i) => `<i class="${i < auswahl.gewaehlt.length ? 'voll' : ''}"></i>`).join('')
      + `<span>${auswahl.gewaehlt.length} von ${PLAETZE}</span>`;
    wurzel.querySelectorAll('.karte').forEach(k => {
      const an = auswahl.gewaehlt.includes(k.dataset.id);
      k.classList.toggle('gewaehlt', an);
      k.setAttribute('aria-pressed', String(an || k.dataset.id === auswahl.fest));
    });
    knopf.disabled = !kannBestaetigen(auswahl);
  }

  // Gesperrte Personen: „Bist du sicher?“, jedes Ja wird schwerer, am Ende bleibt nur Nein.
  let dialogOffen = false;
  function zweifeln(person, karte) {
    if (dialogOffen) return;
    dialogOffen = true;
    let stufe = 0, fluchten = 0, gesprungen = false, sprungZeit = 0;
    const el = document.createElement('div');
    el.className = 'alarm zweifel';
    el.setAttribute('role', 'alertdialog');
    el.innerHTML = `<div class="blatt"><div class="text"><h2></h2><p></p></div><div class="knoepfe"><button class="nein">Nein</button><button class="ja"><span></span></button></div></div>`;
    document.body.appendChild(el);
    const blatt = el.querySelector('.blatt'), h2 = el.querySelector('h2'), p = el.querySelector('p');
    const nein = el.querySelector('.nein'), ja = el.querySelector('.ja');

    function zeige() {
      const z = ZWEIFEL[stufe];
      blatt.dataset.art = z.art;
      h2.textContent = frage(stufe, person.anzeige);
      p.textContent = z.text;
      ja.style.left = ja.style.top = '';
      if (z.ja) ja.firstElementChild.textContent = z.ja;
      neuStarten(blatt); blatt.classList.add('huepfen');
    }
    // Das Ja springt irgendwohin aufs Blatt, nur nie auf den Nein-Knopf.
    function springen() {
      if (!ja.style.left) { ja.style.left = '0px'; ja.style.top = '0px'; } // erst die Sprunggröße annehmen, dann messen
      const b = blatt.getBoundingClientRect(), k = ja.getBoundingClientRect(), n = nein.getBoundingClientRect();
      const abstand = 10;
      let x = 0, y = 0;
      for (let versuch = 0; versuch < 40; versuch++) {
        x = Math.round(Math.random() * (b.width - k.width));
        y = Math.round(Math.random() * (b.height - k.height));
        const l = b.left + x, o = b.top + y;
        const ueberNein = l < n.right + abstand && l + k.width > n.left - abstand && o < n.bottom + abstand && o + k.height > n.top - abstand;
        if (!ueberNein) break;
      }
      ja.style.left = x + 'px';
      ja.style.top = y + 'px';
    }
    ja.addEventListener('pointerdown', e => {
      if (ZWEIFEL[stufe].art !== 'flieht' || fluchten >= 3) { gesprungen = false; return; }
      e.preventDefault(); fluchten++; gesprungen = true; sprungZeit = Date.now(); springen();
    });
    ja.addEventListener('click', e => {
      const art = ZWEIFEL[stufe].art;
      if (gesprungen) { gesprungen = false; return; }
      if (art === 'flieht' && fluchten < 3) return;
      if (ZWEIFEL[stufe + 1].art === 'weg') {
        ja.classList.add('faellt');
        setTimeout(() => { stufe++; zeige(); }, 650);
      } else { stufe++; zeige(); }
    });
    nein.addEventListener('click', () => {
      // Auf dem iPhone kommt der Klick nach dem Sprung an der alten Stelle an: nicht als Nein werten.
      if (Date.now() - sprungZeit < 600) return;
      el.classList.add('weg'); setTimeout(() => el.remove(), 200);
      dialogOffen = false;
      if (!aus.includes(person.id)) aus = [...aus, person.id];
      neuStarten(karte); karte.classList.add('zu', 'wackeln');
      hinweis(`${person.anzeige} bleibt diesmal zu Hause.`);
      kontext.merke({ ...stand, gewaehlt: auswahl.gewaehlt, aus });
    });
    zeige();
    nein.focus();
  }

  function hinweis(text) {
    vollHinweis.textContent = text;
    vollHinweis.classList.add('an'); clearTimeout(vollTimer);
    vollTimer = setTimeout(() => vollHinweis.classList.remove('an'), 2200);
  }

  wurzel.querySelector('.karten').addEventListener('click', e => {
    const karte = e.target.closest('.karte');
    if (!karte || dialogOffen) return;
    const { auswahl: neu, ereignis } = antippen(auswahl, personen, karte.dataset.id);
    auswahl = neu;
    if (ereignis === 'gesperrt') {
      const person = personen.find(p => p.id === karte.dataset.id);
      if (aus.includes(person.id)) {
        neuStarten(karte); karte.classList.add('wackeln');
        hinweis(`${person.anzeige} bleibt diesmal zu Hause.`);
      } else zweifeln(person, karte);
    } else if (ereignis === 'voll') {
      neuStarten(zaehlwerk); zaehlwerk.classList.add('wackeln');
      hinweis('Alle Plätze sind vergeben.');
    } else if (ereignis === 'fest') {
      neuStarten(karte); karte.classList.add('huepfen');
    }
    kontext.merke({ ...stand, gewaehlt: auswahl.gewaehlt, aus });
    zeichne();
  });

  knopf.addEventListener('click', () => {
    if (kannBestaetigen(auswahl)) kontext.weiter({ ...stand, schritt: 'fertig', gewaehlt: auswahl.gewaehlt, aus });
  });
  zeichne();
}
