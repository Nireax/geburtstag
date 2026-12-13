import { kerzenHtml } from '../effekte.js';

export function zeige(wurzel, kontext) {
  wurzel.classList.add('intro');
  wurzel.innerHTML = `
    ${kerzenHtml(6, 0, -1)}
    <div class="mitte">
      <p class="gross in">Stufe 1.</p>
      <h1 class="in d1">Wer kommt mit?</h1>
      <p class="lead in d2">Sechs Runden, je vier Bilder, <b>eine Person.</b> Danach entscheidest du, wer mitkommt.</p>
      <button class="pill in d3" id="los">Los</button>
    </div>`;
  wurzel.querySelector('#los').addEventListener('click', () => kontext.weiter({ ...kontext.stand, schritt: 'runde', runde: 0 }));
}
