// Gemeinsame Keynote-Folie am Anfang jeder Stufe ab Stufe 2, dazu die Fehleranzeige,
// falls die Datei der Stufe fehlt oder nicht zum Code passt.

export function fehlerText(fehler) {
  if (fehler && fehler.name === 'StufeFehltFehler') return 'Diese Stufe ist noch in Arbeit.';
  if (fehler && fehler.name === 'FalscherCodeFehler') return 'Diese Stufe passt nicht zum Code.';
  if (fehler && fehler.name === 'NetzFehler') return 'Gerade keine Verbindung zum Internet.';
  return 'Die Daten konnten nicht geladen werden.';
}

// kontext wird gebraucht, damit „Nochmal versuchen“ die Ansicht neu laden kann.
export function zeigeFehler(wurzel, fehler, kontext) {
  const netz = fehler && fehler.name === 'NetzFehler';
  wurzel.className = 'ansicht intro';
  wurzel.innerHTML = `
    <div class="mitte">
      <p class="gross in">Hoppla.</p>
      <p class="lead in d1">${fehlerText(fehler)}</p>
      <p class="lead in d2">${netz ? 'Kurz warten, dann noch mal.' : 'Schau später noch mal rein.'}</p>
      ${kontext ? '<button class="pill in d3" id="nochmal">Nochmal versuchen</button>' : ''}
    </div>`;
  wurzel.querySelector('#nochmal')?.addEventListener('click', () => kontext.weiter({ ...kontext.stand }), { once: true });
}

export async function zeigeIntro(wurzel, kontext, { nummer, titel, text, teil, weiter }) {
  try { await kontext.daten(teil); } catch (e) { return zeigeFehler(wurzel, e, kontext); }
  wurzel.classList.add('intro');
  wurzel.innerHTML = `
    <div class="mitte">
      <p class="gross in">Stufe ${nummer}.</p>
      <h1 class="in d1">${titel}</h1>
      <p class="lead in d2">${text}</p>
      <button class="pill in d3" id="los">Los</button>
    </div>`;
  wurzel.querySelector('#los').addEventListener('click', () => kontext.weiter({ ...kontext.stand, ...weiter }), { once: true });
}
