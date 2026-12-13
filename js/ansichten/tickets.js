// Finale: vier illustrierte Tickets (eins pro Person) und der Download der echten PDF-Tickets.
import { konfetti } from '../effekte.js';
import { ladeHerunter } from '../tickets.js';
import { zeigeFehler } from './stufenintro.js';
import { STARTSTAND } from '../stand.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const WALD = `<svg class="t-wald" viewBox="0 0 320 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  ${[[18, 34, .7], [52, 18, 1], [88, 30, .8], [126, 12, 1.1], [168, 26, .85], [206, 10, 1.15], [246, 24, .9], [284, 16, 1], [312, 32, .75]]
    .map(([x, y, s]) => `<path d="M${x} ${y} l${14 * s} ${30 * s} h${-7 * s} l${11 * s} ${22 * s} h${-36 * s} l${11 * s} ${-22 * s} h${-7 * s} z" fill="#0f3d24"/>`).join('')}
  ${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 37 + 11) % 320}" cy="${(i * 13 + 7) % 34}" r="${i % 3 ? 1 : 1.6}" fill="#fff" opacity=".85"/>`).join('')}
</svg>`;

function ticket(p, i, n, { wann, wo, extras }) {
  return `
  <article class="ticket" aria-label="Ticket ${i + 1} von ${n}: ${esc(p.anzeige)}">
    <header class="t-kopf">${WALD}<p class="t-ort">${esc(wo.ziel)}</p></header>
    <div class="t-person"><img src="${p.portrait}" alt=""><div><small>Ticket für</small><b>${esc(p.anzeige)}</b></div></div>
    <dl class="t-daten">
      <div><dt>Wann</dt><dd>${esc(wann.aufloesung.titel)}<br>${esc(wann.aufloesung.text)}</dd></div>
      <div><dt>Wo</dt><dd>${esc(wo.zielzeile)}</dd></div>
      ${extras.length ? `<div><dt>Inklusive</dt><dd>${extras.map(esc).join(' · ')}</dd></div>` : ''}
    </dl>
    <div class="t-perforation" aria-hidden="true"></div>
    <footer class="t-abschnitt"><span class="t-nr">${i + 1}/${n}</span><span class="t-streifen" aria-hidden="true"></span><small>QR-Code im PDF</small></footer>
  </article>`;
}

export async function zeige(wurzel, kontext) {
  let wann, wo, was, tickets;
  try { [wann, wo, was, tickets] = await Promise.all([2, 3, 4, 'tickets'].map(t => kontext.daten(t))); }
  catch (e) { return zeigeFehler(wurzel, e, kontext); }
  const { inhalt, stand } = kontext;
  const kind = inhalt.personen.find(p => p.rolle === 'geburtstagskind');
  const alle = [kind, ...stand.gewaehlt.map(id => inhalt.personen.find(p => p.id === id)).filter(Boolean)];
  const extras = was.lose.map(l => l.titel).filter(t => !/eintritt/i.test(t));
  const dateien = tickets.dateien;

  wurzel.classList.add('finale');
  wurzel.innerHTML = `
    <div class="f-kopf">
      <p class="gross in">Geschafft.</p>
      <p class="lead in d1">Vier Tickets. <b>Eins für jeden.</b></p>
    </div>
    <div class="stapel in d2" tabindex="0" aria-label="Tickets, zum Blättern wischen">${alle.map((p, i) => ticket(p, i, alle.length, { wann, wo, extras: i === 0 ? extras : [] })).join('')}</div>
    <div class="punkte" aria-hidden="true">${alle.map((_, i) => `<i class="${i ? '' : 'an'}"></i>`).join('')}</div>
    <div class="knoepfe in d3">${dateien.map((d, i) => `<button class="pill" data-i="${i}">${dateien.length > 1 ? `Ticket ${i + 1} herunterladen` : 'Tickets herunterladen'}</button>`).join('')}</div>
    <p class="hinweis-klein in d3">Am Eingang einfach den QR-Code aus dem PDF zeigen.</p>
    <button class="link nochmal in d3" id="nochmal">Nochmal spielen</button>`;

  const stapel = wurzel.querySelector('.stapel');
  const punkte = [...wurzel.querySelectorAll('.punkte i')];
  stapel.addEventListener('scroll', () => {
    const karte = stapel.firstElementChild?.getBoundingClientRect().width || 1;
    const nr = Math.round(stapel.scrollLeft / (karte + 14));
    punkte.forEach((p, i) => p.classList.toggle('an', i === nr));
  }, { passive: true });
  wurzel.querySelectorAll('.knoepfe .pill').forEach(b => b.addEventListener('click', () => ladeHerunter(dateien[Number(b.dataset.i)])));
  wurzel.querySelector('#nochmal').addEventListener('click', () => {
    kontext.merke({ ...STARTSTAND });
    location.reload(); // zurück zur Code-Eingabe
  });
  setTimeout(konfetti, 400);
}
