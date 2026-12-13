// Der Gag in Stufe 4: In der ersten Runde sind drei Lose Nieten, und das vierte, das er
// anfasst, ist der Hauptgewinn „All inclusive“. Kaum ist er frei, „stürzt die Seite ab“.
// Nach dem Neuladen kommen die echten Lose.
export const NIETEN = Object.freeze([
  { emoji: '🫥', titel: 'Niete', text: 'Knapp daneben.' },
  { emoji: '🙈', titel: 'Niete', text: 'Aber schön gerubbelt.' },
  { emoji: '🥲', titel: 'Niete', text: 'Eins geht noch …' }
]);

export const HAUPTGEWINN = Object.freeze({ emoji: '👑', titel: 'All inclusive', text: 'Alles. Für alle. Den ganzen Tag.' });

// reihenfolge: Indizes der schon angefassten Lose. Das Los bekommt seinen Inhalt beim ersten Anfassen.
export function beruehre(reihenfolge, i) {
  const neu = reihenfolge.includes(i) ? reihenfolge : [...reihenfolge, i];
  const pos = neu.indexOf(i);
  return pos >= NIETEN.length
    ? { reihenfolge: neu, art: 'gewinn', nr: 0 }
    : { reihenfolge: neu, art: 'niete', nr: pos };
}
