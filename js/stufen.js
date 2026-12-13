// Welche Datei gehört zu welcher Stufe, und mit welchem Schlüssel wird sie geöffnet.
// Alles hängt am Startcode von der Karte: Stufe 1 nutzt ihn direkt, jede weitere Stufe
// den Code plus eine feste Endung (normalisiereCode entfernt das Leerzeichen).
import { entschluesseln } from './krypto.js';

export const TEILE = [1, 2, 3, 4, 'tickets'];

export const STUFE_VON_SCHRITT = Object.freeze({
  start: 1, intro: 1, runde: 1, auswahl: 1, fertig: 1,
  wann: 2, schloss: 2,
  wohin: 3, rebus: 3,
  drin: 4, lose: 4, tickets: 4
});

export const dateiFuer = teil => teil === 'tickets' ? 'tickets.enc' : `stufe${teil}.enc`;

export function schluesselFuer(code, teil) {
  if (teil === 1) return code;
  return `${code} ${teil === 'tickets' ? 'tickets' : 'stufe' + teil}`;
}

export class StufeFehltFehler extends Error {
  constructor(teil) { super(`${dateiFuer(teil)} fehlt.`); this.name = 'StufeFehltFehler'; }
}

export class NetzFehler extends Error {
  constructor() { super('Keine Verbindung.'); this.name = 'NetzFehler'; }
}

// 404: Die Stufe ist noch nicht gebaut. Alles andere (offline, Serverfehler): Netz.
export async function ladeTeil(teil, code, holen = (...a) => fetch(...a)) {
  let antwort, umschlag;
  try { antwort = await holen(dateiFuer(teil), { cache: 'no-store' }); } catch { throw new NetzFehler(); }
  if (antwort.status === 404) throw new StufeFehltFehler(teil);
  if (!antwort.ok) throw new NetzFehler();
  try { umschlag = await antwort.json(); } catch { throw new NetzFehler(); }
  return entschluesseln(umschlag, schluesselFuer(code, teil));
}
