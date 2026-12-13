// Reine Rate-Logik: kein DOM, jede Funktion gibt einen neuen Zustand zurück.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const FUELLER = 'ABDEGHIKLMNORSTU';
const ERSATZ = { 'Ä': 'AE', 'Ö': 'OE', 'Ü': 'UE', 'ß': 'SS', 'ẞ': 'SS' };

export function rateWort(anzeige) {
  return [...String(anzeige)].map(c => ERSATZ[c.toUpperCase()] ?? ERSATZ[c] ?? c).join('')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toUpperCase().replace(/[^A-Z]/g, '');
}

function mische(arr, zufall) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function tastatur(wort, zufall = Math.random) {
  const buchstaben = [...wort];
  const kandidaten = [...FUELLER, ...ALPHABET].filter((c, i, a) => a.indexOf(c) === i && !wort.includes(c));
  const fueller = mische(kandidaten, zufall).slice(0, Math.max(0, 12 - buchstaben.length));
  return mische(buchstaben.concat(fueller), zufall);
}

export function neueRunde(wort, zufall = Math.random) {
  return { wort, tasten: tastatur(wort, zufall), eingabe: [], fehler: 0 };
}

export function benutzteTasten(r) {
  return new Set(r.eingabe.map(e => e.taste));
}

export function tippe(r, taste) {
  if (taste < 0 || taste >= r.tasten.length) return r;
  if (r.eingabe.length >= r.wort.length || benutzteTasten(r).has(taste)) return r;
  return { ...r, eingabe: [...r.eingabe, { buchstabe: r.tasten[taste], taste, tipp: false }] };
}

export function loesche(r) {
  const letzte = r.eingabe[r.eingabe.length - 1];
  if (!letzte || letzte.tipp) return r;
  return { ...r, eingabe: r.eingabe.slice(0, -1) };
}

export function tipp(r) {
  let richtig = 0;
  while (richtig < r.eingabe.length && r.eingabe[richtig].buchstabe === r.wort[richtig]) richtig++;
  if (richtig >= r.wort.length) return r;
  const eingabe = r.eingabe.slice(0, richtig);
  const benutzt = new Set(eingabe.map(e => e.taste));
  const gesucht = r.wort[richtig];
  const taste = r.tasten.findIndex((c, i) => c === gesucht && !benutzt.has(i));
  return { ...r, eingabe: [...eingabe, { buchstabe: gesucht, taste, tipp: true }] };
}

export function pruefe(r) {
  if (r.eingabe.length < r.wort.length) return 'unvollstaendig';
  return r.eingabe.map(e => e.buchstabe).join('') === r.wort ? 'richtig' : 'falsch';
}

export function nachFehler(r) {
  return { ...r, fehler: r.fehler + 1, eingabe: r.eingabe.filter(e => e.tipp) };
}

export function zeigeTippHinweis(r) {
  return r.fehler >= 2;
}
