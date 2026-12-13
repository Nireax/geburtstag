// Reine Auswahl-Logik: Wer kommt mit? Das Geburtstagskind ist fest, 3 Plätze sind frei.
export const PLAETZE = 3;

export function neueAuswahl(personen) {
  const kind = personen.find(p => p.rolle === 'geburtstagskind');
  return { fest: kind ? kind.id : null, gewaehlt: [] };
}

export function antippen(a, personen, id) {
  const person = personen.find(p => p.id === id);
  if (!person || id === a.fest) return { auswahl: a, ereignis: 'fest' };
  if (person.rolle === 'gesperrt') return { auswahl: a, ereignis: 'gesperrt' };
  if (a.gewaehlt.includes(id)) return { auswahl: { ...a, gewaehlt: a.gewaehlt.filter(x => x !== id) }, ereignis: 'abgewaehlt' };
  if (a.gewaehlt.length >= PLAETZE) return { auswahl: a, ereignis: 'voll' };
  return { auswahl: { ...a, gewaehlt: [...a.gewaehlt, id] }, ereignis: 'gewaehlt' };
}

export function kannBestaetigen(a) {
  return a.gewaehlt.length === PLAETZE;
}
