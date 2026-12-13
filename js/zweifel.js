// Der Gag bei gesperrten Personen: „Bist du sicher?“, und jedes Ja wird schwerer.
// art: wie sich der Ja-Knopf in dieser Stufe benimmt (siehe ansichten/auswahl.js).
export const ZWEIFEL = [
  { titel: 'Bist du sicher, dass du {name} dabei haben willst?', text: 'Es gibt nur vier Tickets.', ja: 'Ja', art: 'normal' },
  { titel: 'Wirklich {name}?', text: 'Denk an die Glühweinvorräte.', ja: 'Ja', art: 'klein' },
  { titel: 'Ganz sicher?', text: 'Die Knöpfe haben kurz die Plätze getauscht.', ja: 'Ja', art: 'getauscht' },
  { titel: 'Hmm.', text: 'Der Ja-Knopf ist gerade etwas scheu.', ja: 'Ja', art: 'flieht' },
  { titel: 'Letzte Chance …', text: 'Du willst es wirklich wissen, oder?', ja: 'ja', art: 'winzig' },
  { titel: 'Ups.', text: 'Der Ja-Knopf ist leider kaputt gegangen.', ja: null, art: 'weg' }
];

export const frage = (i, name) => ZWEIFEL[i].titel.replace('{name}', name);
