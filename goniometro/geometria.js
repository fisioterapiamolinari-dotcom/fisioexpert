// Calcolo degli angoli articolari sul piano dell'immagine (come un goniometro
// appoggiato sulla foto). Nessuna dipendenza: si può provare anche da solo.
// I punti sono in pixel, con y verso il basso. Gli indici sono quelli di MediaPipe Pose.

export const NOMI = {
  0: 'naso', 7: 'orecchio sx', 8: 'orecchio dx', 11: 'spalla sx', 12: 'spalla dx', 13: 'gomito sx', 14: 'gomito dx',
  15: 'polso sx', 16: 'polso dx', 23: 'anca sx', 24: 'anca dx', 25: 'ginocchio sx', 26: 'ginocchio dx',
  27: 'caviglia sx', 28: 'caviglia dx', 29: 'tallone sx', 30: 'tallone dx', 31: 'punta piede sx', 32: 'punta piede dx'
};

const vet = (a, b) => ({ x: b.x - a.x, y: b.y - a.y });
const medio = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const croce = (a, b) => a.x * b.y - a.y * b.x;
const scalare = (a, b) => a.x * b.x + a.y * b.y;
// Angolo con segno da a verso b: positivo in senso orario sullo schermo.
const ang = (a, b) => Math.atan2(croce(a, b), scalare(a, b)) * 180 / Math.PI;
// Porta l'angolo tra -90 e 270: una flessione di spalla di 185° non deve diventare -175°.
const ampio = v => { while (v <= -90) v += 360; while (v > 270) v -= 360; return v; };
const SU = { x: 0, y: -1 };

// Indici del lato scelto ('sx' o 'dx')
function L(lato) {
  const d = lato === 'dx' ? 1 : 0;
  return { orecchio: 7 + d, spalla: 11 + d, gomito: 13 + d, polso: 15 + d, anca: 23 + d, ginocchio: 25 + d, caviglia: 27 + d, tallone: 29 + d, punta: 31 + d,
    altraSpalla: 12 - d, altraAnca: 24 - d };
}

// Da che parte guarda il paziente quando è ripreso di lato: +1 o -1.
// Si ricava dal viso rispetto al tronco, quindi vale anche da sdraiati.
export function verso(p, lato) {
  const k = L(lato);
  const tronco = vet(p[k.anca], p[k.spalla]), viso = vet(p[k.orecchio], p[0]);
  const n = Math.hypot(tronco.x, tronco.y) * Math.hypot(viso.x, viso.y);
  return n ? croce(tronco, viso) / n : 0;
}

const flesSpalla = (p, k, h) => ampio(-h * ang(vet(p[k.spalla], p[k.anca]), vet(p[k.spalla], p[k.gomito])));
const flesGomito = (p, k, h) => ampio(-h * ang(vet(p[k.spalla], p[k.gomito]), vet(p[k.gomito], p[k.polso])));
const flesAnca = (p, k, h) => ampio(-h * ang(vet(p[k.spalla], p[k.anca]), vet(p[k.anca], p[k.ginocchio])));
const flesGinocchio = (p, k, h) => ampio(h * ang(vet(p[k.anca], p[k.ginocchio]), vet(p[k.ginocchio], p[k.caviglia])));
const dorsi = (p, k) => 90 - Math.abs(ang(vet(p[k.caviglia], p[k.ginocchio]), vet(p[k.tallone], p[k.punta])));
const flesTronco = (p, k, h) => ampio(h * ang(SU, vet(p[k.anca], p[k.spalla])));
const flesCollo = (p, k, h) => ampio(h * ang(vet(p[k.anca], p[k.spalla]), vet(p[k.orecchio], p[0])) );

function abdSpalla(p, k) {
  const tronco = vet(medio(p[11], p[12]), medio(p[23], p[24]));
  const fuori = vet(p[k.altraSpalla], p[k.spalla]);
  return ampio(Math.sign(croce(tronco, fuori)) * ang(tronco, vet(p[k.spalla], p[k.gomito])));
}
const abdAnca = (p, k) => 90 - Math.abs(ang(vet(p[k.altraAnca], p[k.anca]), vet(p[k.anca], p[k.ginocchio])));
// Inclinazioni: positive verso il lato scelto, sia di fronte sia di spalle
const versoLato = (p, lato) => (p[11].x > p[12].x ? -1 : 1) * (lato === 'dx' ? 1 : -1);
const inclCollo = (p, k, h, lato) => versoLato(p, lato) * ang(vet(p[12], p[11]), vet(p[8], p[7]));
const inclTronco = (p, k, h, lato) => versoLato(p, lato) * ang(SU, vet(medio(p[23], p[24]), medio(p[11], p[12])));

// vista: 'lato' o 'fronte'; punti: quelli necessari; linee: cosa si disegna; azzera: serve lo zero in posizione neutra
const mov = (id, gruppo, nome, vista, calcola, punti, linee, extra = {}) => ({ id, gruppo, nome, vista, calcola, punti, linee, ...extra });
const arto = (...n) => k => n.map(x => k[x]);
const catena = (...n) => k => n.slice(1).map((x, i) => [k[n[i]], k[x]]);
const frontali = k => [11, 12, 23, 24];

export const MOVIMENTI = [
  mov('spalla-fles', 'Spalla', 'Flessione', 'lato', flesSpalla, arto('anca', 'spalla', 'gomito'), catena('anca', 'spalla', 'gomito')),
  mov('spalla-est', 'Spalla', 'Estensione', 'lato', (...a) => -flesSpalla(...a), arto('anca', 'spalla', 'gomito'), catena('anca', 'spalla', 'gomito')),
  mov('spalla-abd', 'Spalla', 'Abduzione', 'fronte', abdSpalla, k => [11, 12, 23, 24, k.gomito], k => [[11, 12], [23, 24], [k.spalla, k.gomito]]),
  mov('gomito-fles', 'Gomito', 'Flessione', 'lato', flesGomito, arto('spalla', 'gomito', 'polso'), catena('spalla', 'gomito', 'polso')),
  mov('gomito-est', 'Gomito', 'Estensione', 'lato', (...a) => -flesGomito(...a), arto('spalla', 'gomito', 'polso'), catena('spalla', 'gomito', 'polso'), { nota: '0° = gomito dritto. Un valore negativo sono i gradi che mancano.' }),
  mov('anca-fles', 'Anca', 'Flessione', 'lato', flesAnca, arto('spalla', 'anca', 'ginocchio'), catena('spalla', 'anca', 'ginocchio'), { nota: 'Misurata rispetto al tronco: tieni ferma la schiena.' }),
  mov('anca-est', 'Anca', 'Estensione', 'lato', (...a) => -flesAnca(...a), arto('spalla', 'anca', 'ginocchio'), catena('spalla', 'anca', 'ginocchio'), { nota: 'Misurata rispetto al tronco: tieni ferma la schiena.' }),
  mov('anca-abd', 'Anca', 'Abduzione', 'fronte', abdAnca, k => [23, 24, k.ginocchio], k => [[23, 24], [k.anca, k.ginocchio]]),
  mov('ginocchio-fles', 'Ginocchio', 'Flessione', 'lato', flesGinocchio, arto('anca', 'ginocchio', 'caviglia'), catena('anca', 'ginocchio', 'caviglia')),
  mov('ginocchio-est', 'Ginocchio', 'Estensione', 'lato', (...a) => -flesGinocchio(...a), arto('anca', 'ginocchio', 'caviglia'), catena('anca', 'ginocchio', 'caviglia'), { nota: '0° = ginocchio dritto. Negativo: gradi mancanti. Positivo: iperestensione.' }),
  mov('caviglia-dors', 'Caviglia', 'Dorsiflessione', 'lato', dorsi, arto('ginocchio', 'caviglia', 'tallone', 'punta'), k => [[k.ginocchio, k.caviglia], [k.tallone, k.punta]], { nota: 'Misura poco affidabile in automatico: controlla e correggi i punti sulla foto.' }),
  mov('caviglia-plant', 'Caviglia', 'Plantiflessione', 'lato', (...a) => -dorsi(...a), arto('ginocchio', 'caviglia', 'tallone', 'punta'), k => [[k.ginocchio, k.caviglia], [k.tallone, k.punta]], { nota: 'Misura poco affidabile in automatico: controlla e correggi i punti sulla foto.' }),
  mov('collo-fles', 'Collo', 'Flessione', 'lato', flesCollo, k => [k.anca, k.spalla, k.orecchio, 0], k => [[k.anca, k.spalla], [k.orecchio, 0]], { azzera: true, nota: 'Stima globale del capo rispetto al tronco.' }),
  mov('collo-est', 'Collo', 'Estensione', 'lato', (...a) => -flesCollo(...a), k => [k.anca, k.spalla, k.orecchio, 0], k => [[k.anca, k.spalla], [k.orecchio, 0]], { azzera: true, nota: 'Stima globale del capo rispetto al tronco.' }),
  mov('collo-incl', 'Collo', 'Inclinazione', 'fronte', inclCollo, () => [11, 12, 7, 8], () => [[11, 12], [7, 8]], { nota: 'Stima globale del capo rispetto alle spalle.' }),
  mov('tronco-fles', 'Tronco', 'Flessione', 'lato', flesTronco, arto('anca', 'spalla'), catena('anca', 'spalla'), { nota: 'Inclinazione rispetto alla verticale: comprende le anche. Tieni il telefono dritto.' }),
  mov('tronco-est', 'Tronco', 'Estensione', 'lato', (...a) => -flesTronco(...a), arto('anca', 'spalla'), catena('anca', 'spalla'), { nota: 'Inclinazione rispetto alla verticale: comprende le anche. Tieni il telefono dritto.' }),
  mov('tronco-incl', 'Tronco', 'Inclinazione', 'fronte', inclTronco, frontali, () => [[11, 12], [23, 24], [11, 23], [12, 24]], { nota: 'Inclinazione rispetto alla verticale. Tieni il telefono dritto.' })
];

export const trova = id => MOVIMENTI.find(m => m.id === id);
export const puntiDi = (m, lato) => m.punti(L(lato));
export const lineeDi = (m, lato) => m.linee(L(lato));
export const gradi = (m, p, lato, h) => m.calcola(p, L(lato), h, lato);
export const mediana = v => { const o = [...v].sort((a, b) => a - b), n = o.length; return n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2; };
