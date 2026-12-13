import { zeigeIntro } from './stufenintro.js';

export const zeige = (wurzel, kontext) => zeigeIntro(wurzel, kontext, {
  nummer: 2, titel: 'Wann?', teil: 2,
  text: 'Ein Schloss, drei Räder. <b>Die Hinweise kennst nur du.</b>',
  weiter: { schritt: 'schloss' }
});
