// Tickets: PDFs liegen Byte für Byte unverändert als Base64 in tickets.enc.
export { zuBase64, ausBase64 } from './krypto.js';
import { ausBase64 } from './krypto.js';

export function ladeHerunter(datei, doc = document) {
  const url = URL.createObjectURL(new Blob([ausBase64(datei.data)], { type: 'application/pdf' }));
  const a = doc.createElement('a');
  a.href = url; a.download = datei.name; a.rel = 'noopener';
  doc.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
