// Fortschritt im Handy speichern (localStorage). Wirft nie.
import { STUFE_VON_SCHRITT } from './stufen.js';

const SCHLUESSEL = 'raetseljagd-stand-v1';

export const STARTSTAND = Object.freeze({ stufe: 1, schritt: 'start', runde: 0, gewaehlt: [], aus: [], teil: 0, frei: [], panne: false });
const neuerStart = () => ({ ...STARTSTAND, gewaehlt: [], aus: [], frei: [] });
const STANDARD = () => ({ aus: [], teil: 0, frei: [], panne: false });

function speicherOderNull(speicher) {
  try { return speicher ?? globalThis.localStorage ?? null; } catch { return null; }
}

function gueltig(s) {
  return s && Object.hasOwn(STUFE_VON_SCHRITT, s.schritt) && STUFE_VON_SCHRITT[s.schritt] === s.stufe
    && Number.isInteger(s.runde) && s.runde >= 0 && s.runde <= 5
    && Array.isArray(s.gewaehlt) && s.gewaehlt.every(x => typeof x === 'string')
    && (s.aus === undefined || (Array.isArray(s.aus) && s.aus.every(x => typeof x === 'string')))
    && (s.teil === undefined || (Number.isInteger(s.teil) && s.teil >= 0 && s.teil <= 11))
    && (s.frei === undefined || (Array.isArray(s.frei) && s.frei.every(x => Number.isInteger(x) && x >= 0 && x <= 3)
      && new Set(s.frei).size === s.frei.length))
    && (s.panne === undefined || typeof s.panne === 'boolean');
}

export function ladeStand(speicher) {
  try {
    const roh = speicherOderNull(speicher)?.getItem(SCHLUESSEL);
    const s = roh ? JSON.parse(roh) : null;
    return gueltig(s) ? { ...STANDARD(), ...s } : neuerStart();
  } catch {
    return neuerStart();
  }
}

export function speichereStand(stand, speicher) {
  try { speicherOderNull(speicher)?.setItem(SCHLUESSEL, JSON.stringify(stand)); } catch { /* privater Modus oder voll */ }
}

export function nachEntsperren(stand) {
  return stand.schritt === 'start' ? { ...stand, schritt: 'intro' } : stand;
}
