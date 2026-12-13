// Kerzen und Konfetti (aus dem Keynote-Prototyp).
const FLAMME = '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M6 0 C9 6 12 9 12 13 A6 6 0 0 1 0 13 C0 9 3 6 6 0Z" fill="#ffb340"/><path d="M6 8 C7.5 11 9 12 9 14.5 A3 3 0 0 1 3 14.5 C3 12 4.5 11 6 8Z" fill="#fff3c4"/></svg>';

export function kerzenHtml(anzahl, angezuendet, aktuell) {
  const kerzen = Array.from({ length: anzahl }, (_, i) =>
    `<div class="kerze ${i < angezuendet ? 'an' : i === aktuell ? 'aktuell' : ''}"><div class="flamme">${FLAMME}</div></div>`).join('');
  return `<div class="kerzen" role="img" aria-label="${angezuendet} von ${anzahl} gefunden">${kerzen}</div>`;
}

export const wenigerBewegung = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Konfetti: sauber, wenige Formen, iOS-Systemfarben.
export function konfetti() {
  if (wenigerBewegung()) return;
  const cv = document.createElement('canvas');
  cv.className = 'konfetti';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const farben = ['#ff375f', '#ffd60a', '#30d158', '#64d2ff', '#bf5af2', '#f5f5f7'];
  const ox = innerWidth / 2, oy = innerHeight * .38;
  const teile = Array.from({ length: 90 }, () => {
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 7 + Math.random() * 9;
    return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 5 + Math.random() * 5, h: 9 + Math.random() * 7,
      rot: Math.random() * 6, vr: (Math.random() - .5) * .35, c: farben[(Math.random() * farben.length) | 0], rund: Math.random() < .3 };
  });
  const t0 = performance.now();
  (function bild(t) {
    const leben = (t - t0) / 2600;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of teile) {
      p.vy += .28; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - leben * leben); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.c; ctx.scale(1, Math.abs(Math.cos(p.rot * 1.7)) + .15);
      ctx.beginPath();
      if (p.rund) ctx.arc(0, 0, p.w / 2 + 1, 0, 7); else ctx.rect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.fill(); ctx.restore();
    }
    if (leben < 1) requestAnimationFrame(bild); else cv.remove();
  })(t0);
}
