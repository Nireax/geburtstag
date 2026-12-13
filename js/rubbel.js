// Rubbellos: Ab diesem Anteil freigerubbelter Fläche deckt sich das Los ganz auf.
export const SCHWELLE = 0.5;

// alpha: RGBA-Daten aus getImageData; gezählt wird jedes schritt-te Pixel.
export function anteilFrei(alpha, schritt = 16) {
  let frei = 0, gesamt = 0;
  for (let i = 3; i < alpha.length; i += 4 * schritt) { gesamt++; if (alpha[i] === 0) frei++; }
  return gesamt ? frei / gesamt : 0;
}
