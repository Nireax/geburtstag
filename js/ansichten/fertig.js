import { kerzenHtml, konfetti } from '../effekte.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function aufzaehlung(namen) {
  return namen.length > 1 ? `${namen.slice(0, -1).join(', ')} und ${namen[namen.length - 1]}` : namen.join('');
}

export function zeige(wurzel, kontext) {
  const { inhalt, stand } = kontext;
  const kind = inhalt.personen.find(p => p.rolle === 'geburtstagskind');
  const mit = stand.gewaehlt.map(id => inhalt.personen.find(p => p.id === id)).filter(Boolean);
  const alle = [kind, ...mit];

  wurzel.classList.add('fertig');
  wurzel.innerHTML = `
    ${kerzenHtml(6, 6, -1)}
    <div class="mitte">
      <p class="gross in">Stufe 1 geschafft.</p>
      <div class="reihe">${alle.map((p, i) => `<img src="${p.portrait}" alt="${esc(p.anzeige)}" style="animation-delay:${0.2 + i * 0.08}s">`).join('')}</div>
      <p class="lead in d2"><b>${esc(aufzaehlung(alle.map(p => p.anzeige)))}</b> sind dabei.</p>
      <button class="pill in d3" id="weiter">Weiter</button>
    </div>`;
  wurzel.querySelector('#weiter').addEventListener('click', () => kontext.weiter({ ...kontext.stand, stufe: 2, schritt: 'wann' }), { once: true });
  setTimeout(konfetti, 400);
}
