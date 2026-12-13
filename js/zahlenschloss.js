// Zahlenschloss: drei Räder (Tag, Monat, Stunde). Werte als [tag, monat, stunde], Monat 1–12.
export const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export const RAEDER = Object.freeze([
  { id: 'tag', min: 1, max: 31 },
  { id: 'monat', min: 1, max: 12 },
  { id: 'stunde', min: 0, max: 23 }
]);

const soll = loesung => RAEDER.map(r => loesung[r.id]);

export const istGeloest = (werte, loesung) => soll(loesung).every((s, i) => werte[i] === s);

export function tippRad(werte, loesung) {
  const s = soll(loesung);
  const rad = s.findIndex((x, i) => werte[i] !== x);
  if (rad < 0) return { werte: [...werte], rad: -1 };
  const neu = [...werte]; neu[rad] = s[rad];
  return { werte: neu, rad };
}

export function startWerte(loesung, zufall = Math.random) {
  return RAEDER.map(r => {
    const anzahl = r.max - r.min; // ohne die Lösung
    let w = r.min + Math.floor(zufall() * anzahl);
    if (w >= loesung[r.id]) w++;
    return w;
  });
}
