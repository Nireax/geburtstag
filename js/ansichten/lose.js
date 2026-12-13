// Stufe 4: vier Rubbellose. Freigerubbelte Lose merkt sich der Fortschritt (stand.frei).
import { konfetti, wenigerBewegung } from '../effekte.js';
import { SCHWELLE, anteilFrei } from '../rubbel.js';
import { zeigeFehler } from './stufenintro.js';
import { NIETEN, HAUPTGEWINN, beruehre } from '../panne.js';
import { absturz } from '../absturz.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PINSEL = 34;
const preisHtml = l => `${l.bild ? `<img src="${l.bild}" alt="">` : `<span class="emoji">${esc(l.emoji)}</span>`}<b>${esc(l.titel)}</b><small>${esc(l.text)}</small>`;

export async function zeige(wurzel, kontext) {
  let daten;
  try { daten = await kontext.daten(4); } catch (e) { return zeigeFehler(wurzel, e, kontext); }
  const { lose, schluss } = daten;
  const gag = !kontext.stand.panne; // erste Runde: Nieten, Hauptgewinn, Absturz
  wurzel.classList.add('lose');
  wurzel.innerHTML = `
    <div class="kopf">
      <p class="zaehler">Stufe 4</p>
      <h1>Was ist drin?</h1>
      <p class="lead">Rubbel die Lose <b>mit dem Finger</b> frei.</p>
    </div>
    <div class="raster">${lose.map((l, i) => `
      <div class="los ${!gag && kontext.stand.frei.includes(i) ? 'frei' : ''}" data-i="${i}">
        <div class="preis">${gag ? '' : preisHtml(l)}</div>
        <canvas aria-label="Los ${i + 1} freirubbeln" role="button" tabindex="0"></canvas>
      </div>`).join('')}
    </div>
    <div class="schluss">${schluss ? `<p class="titel">${esc(schluss)}</p>` : ''}<button class="pill" id="weiter">Zu den Tickets</button></div>`;

  const losAlle = [...wurzel.querySelectorAll('.los')];
  if (gag) return ersteRunde(wurzel, kontext, losAlle);

  const fertigPruefen = () => {
    if (kontext.stand.frei.length < lose.length) return;
    wurzel.classList.add('alle');
    setTimeout(konfetti, 300);
  };
  wurzel.querySelector('#weiter').addEventListener('click', () => kontext.weiter({ ...kontext.stand, schritt: 'tickets' }), { once: true });

  function aufdecken(los) {
    if (los.classList.contains('frei')) return;
    los.classList.add('frei');
    const i = Number(los.dataset.i);
    kontext.merke({ ...kontext.stand, frei: [...new Set([...kontext.stand.frei, i])].sort() });
    fertigPruefen();
  }

  requestAnimationFrame(() => losAlle.filter(l => !l.classList.contains('frei')).forEach(los => beschichte(los, aufdecken)));
  fertigPruefen();
}

// Erste Runde: Der Inhalt eines Loses steht erst fest, wenn er es anfasst.
function ersteRunde(wurzel, kontext, losAlle) {
  let reihenfolge = [];
  let vorbei = false;
  const anfassen = los => {
    if (los.dataset.art) return;
    const e = beruehre(reihenfolge, Number(los.dataset.i));
    reihenfolge = e.reihenfolge;
    los.dataset.art = e.art;
    los.classList.add(e.art);
    los.querySelector('.preis').innerHTML = preisHtml(e.art === 'gewinn' ? HAUPTGEWINN : NIETEN[e.nr]);
  };
  const aufdecken = los => {
    if (los.classList.contains('frei') || vorbei) return;
    los.classList.add('frei');
    if (los.dataset.art !== 'gewinn') return;
    vorbei = true;
    setTimeout(konfetti, 150);
    absturz(wurzel, {
      gemerkt: () => kontext.merke({ ...kontext.stand, panne: true, frei: [] }),
      neuLaden: () => kontext.weiter({ ...kontext.stand })
    });
  };
  requestAnimationFrame(() => losAlle.forEach(los => beschichte(los, aufdecken, anfassen)));
}

function beschichte(los, aufdecken, anfassen = () => {}) {
  const cv = los.querySelector('canvas'), ctx = cv.getContext('2d');
  const dpr = devicePixelRatio || 1, w = los.clientWidth, h = los.clientHeight;
  cv.width = w * dpr; cv.height = h * dpr; ctx.scale(dpr, dpr);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#d1d1d6'); g.addColorStop(.5, '#8e8e93'); g.addColorStop(1, '#c7c7cc');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.font = '600 15px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Rubbeln', w / 2, h / 2 + 5);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = ctx.strokeStyle = '#000'; // volle Deckkraft: Rubbeln entfernt die Schicht ganz
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = PINSEL;

  let letzter = null, bewegt = false, zaehler = 0;
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const pruefe = () => { if (anteilFrei(ctx.getImageData(0, 0, cv.width, cv.height).data) > SCHWELLE) aufdecken(los); };
  const punkt = ([x, y], r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };

  cv.addEventListener('pointerdown', e => {
    anfassen(los);
    if (wenigerBewegung()) return aufdecken(los);
    cv.setPointerCapture(e.pointerId); letzter = pos(e); bewegt = false;
  });
  cv.addEventListener('pointermove', e => {
    if (!letzter) return;
    const p = pos(e);
    if (Math.hypot(p[0] - letzter[0], p[1] - letzter[1]) < 2) return;
    bewegt = true;
    ctx.beginPath(); ctx.moveTo(...letzter); ctx.lineTo(...p); ctx.stroke(); letzter = p;
    if (++zaehler % 8 === 0) pruefe();
  });
  const ende = () => {
    if (letzter && !bewegt) punkt(letzter, PINSEL * .8); // Antippen rubbelt eine Stelle frei
    if (letzter) pruefe();
    letzter = null;
  };
  cv.addEventListener('pointerup', ende);
  cv.addEventListener('pointercancel', ende);
  cv.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); anfassen(los); aufdecken(los); } });
}
