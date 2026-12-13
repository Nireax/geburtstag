import { zeigeIntro } from './stufenintro.js';

export const zeige = (wurzel, kontext) => zeigeIntro(wurzel, kontext, {
  nummer: 3, titel: 'Wohin?', teil: 3,
  text: 'Ein paar Bilderrätsel. <b>Ein Ziel.</b>',
  weiter: { schritt: 'rebus', teil: 0 }
});
