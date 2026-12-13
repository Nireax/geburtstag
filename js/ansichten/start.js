import { GRUSS_VORHER, grussNachher, FALSCHER_CODE } from '../texte.js';

export function zeige(wurzel, kontext) {
  wurzel.classList.add('start');
  wurzel.innerHTML = `
    <div class="kopf">
      <div class="startbild"></div>
      <h1 class="in" id="gruss">${GRUSS_VORHER}</h1>
      <form class="in d1" novalidate>
        <input id="code" type="text" inputmode="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
               placeholder="Code" aria-label="Code" enterkeyhint="go">
        <button class="pill" type="submit">Öffnen</button>
        <p class="fehler" role="alert"></p>
      </form>
    </div>`;
  ladeStartbild(wurzel);
  const form = wurzel.querySelector('form');
  const feld = wurzel.querySelector('#code');
  const knopf = form.querySelector('button');
  const fehler = form.querySelector('.fehler');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!feld.value.trim()) { feld.focus(); return; }
    knopf.disabled = true; knopf.textContent = 'Öffne …'; fehler.textContent = '';
    try {
      const name = await kontext.entsperren(feld.value);
      feld.blur();
      wurzel.classList.add('offen');
      const gruss = wurzel.querySelector('#gruss');
      gruss.classList.remove('in'); void gruss.offsetWidth;
      gruss.textContent = grussNachher(name); gruss.classList.add('in');
      setTimeout(() => kontext.weiterNachEntsperren(), 1400);
    } catch (err) {
      knopf.disabled = false; knopf.textContent = 'Öffnen';
      fehler.textContent = err && err.name === 'FalscherCodeFehler' ? FALSCHER_CODE : 'Die Daten konnten nicht geladen werden.';
      feld.classList.remove('wackeln'); void feld.offsetWidth; feld.classList.add('wackeln');
      feld.select();
    }
  });
}

// Optional und unverschlüsselt: start.json mit eigenem Gruß und Bild für die Seite vor dem Code.
// Liegt nicht im Repo, sondern wird nur beim Veröffentlichen dazugelegt.
async function ladeStartbild(wurzel) {
  try {
    const antwort = await fetch('start.json', { cache: 'no-store' });
    if (!antwort.ok) return;
    const { gruss, bild } = await antwort.json();
    const h1 = wurzel.querySelector('#gruss');
    if (gruss && h1 && !wurzel.classList.contains('offen')) h1.textContent = gruss;
    if (bild) {
      const img = new Image();
      img.alt = ''; img.src = bild; img.className = 'in';
      img.onload = () => wurzel.querySelector('.startbild')?.appendChild(img);
    }
  } catch { /* ohne start.json bleibt die schlichte Startseite */ }
}
