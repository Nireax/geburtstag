import { zeigeIntro } from './stufenintro.js';

export const zeige = (wurzel, kontext) => zeigeIntro(wurzel, kontext, {
  nummer: 4, titel: 'Was ist drin?', teil: 4,
  text: 'Vier Lose. <b>Rubbeln erlaubt.</b>',
  weiter: { schritt: 'lose', frei: [] }
});
