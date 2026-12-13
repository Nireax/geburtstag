// Ver- und Entschlüsselung der Inhalte (Browser und Node, über globalThis.crypto).
const enc = new TextEncoder();
const dec = new TextDecoder();
const STANDARD_ITERATIONEN = 250000;

export class FalscherCodeFehler extends Error {
  constructor() { super('Der Code passt nicht.'); this.name = 'FalscherCodeFehler'; }
}

// Großschreibung, Leerzeichen, Bindestriche und ä/ae, ß/ss spielen keine Rolle.
export function normalisiereCode(code) {
  return String(code).normalize('NFC').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function zuBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function ausBase64(text) {
  const s = atob(text);
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b;
}

async function schluessel(code, salt, iterationen) {
  const basis = await crypto.subtle.importKey('raw', enc.encode(normalisiereCode(code)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: iterationen, hash: 'SHA-256' },
    basis, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function verschluesseln(objekt, code, iterationen = STANDARD_ITERATIONEN) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await schluessel(code, salt, iterationen);
  const daten = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(objekt))));
  return { v: 1, salt: zuBase64(salt), iv: zuBase64(iv), iter: iterationen, data: zuBase64(daten) };
}

export async function entschluesseln(umschlag, code) {
  const key = await schluessel(code, ausBase64(umschlag.salt), umschlag.iter);
  let klar;
  try {
    klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ausBase64(umschlag.iv) }, key, ausBase64(umschlag.data));
  } catch {
    throw new FalscherCodeFehler();
  }
  return JSON.parse(dec.decode(klar));
}
