import { MOVIMENTI, NOMI, trova, puntiDi, lineeDi, gradi, verso, mediana } from './geometria.js';

const $ = id => document.getElementById(id);
const video = $('video'), canvas = $('canvas'), ctx = canvas.getContext('2d');
const VISIBILE = 0.5;          // sotto questa soglia il punto non è considerato visto
const MAX_VIDEO_MS = 120000;   // la registrazione si ferma da sola dopo 2 minuti
const grado = v => `${Math.round(v) || 0}°`;
const diff = (a, b) => Math.round(a) - Math.round(b);   // così i conti tornano con i gradi mostrati
const segno = v => `${Math.round(v) > 0 ? '+' : ''}${Math.round(v) || 0}°`;
const quando = t => new Date(t).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
const descrivi = m => `${m.gruppo} · ${m.nome}`;

const st = {
  mov: MOVIMENTI[0], lato: 'dx', camera: 'environment', stream: null, daFile: false,
  punti: null, h: 1, voti: 0, inverti: 1, zero: 0, zeroFatto: false,
  ultimi: [], valore: null, misura: null, rec: null, urlVideo: null, pausa: false
};

function toast(t) {
  // dentro una finestra aperta, altrimenti resterebbe nascosto dietro
  (document.querySelector('dialog[open]') || document.body).append($('toast'));
  $('toast').textContent = t; $('toast').hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { $('toast').hidden = true; }, 3200);
}

/* ---------- archivio sul telefono ---------- */
const db = new Promise((ok, no) => {
  const r = indexedDB.open('goniometro', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('misure', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function archivio(modo, fn) {
  const t = (await db).transaction('misure', modo), r = fn(t.objectStore('misure'));
  return new Promise((ok, no) => { t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); });
}
const tutte = async () => (await archivio('readonly', s => s.getAll())).sort((a, b) => b.data - a.data);

/* ---------- riconoscimento del corpo ---------- */
let rilevatore, modo = 'VIDEO', orologio = 0;
async function caricaRilevatore() {
  if (!rilevatore) {
    rilevatore = (async () => {
      const { PoseLandmarker } = await import('./mediapipe/vision_bundle.mjs');
      const base = new URL('mediapipe/', location.href).href;
      const file = { wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' };
      const crea = delegate => PoseLandmarker.createFromOptions(file, {
        baseOptions: { modelAssetPath: base + 'pose_landmarker_full.task', delegate }, runningMode: 'VIDEO', numPoses: 1
      });
      try { return await crea('GPU'); } catch (e) { return crea('CPU'); }
    })();
    rilevatore.catch(() => { rilevatore = null; });
  }
  return rilevatore;
}
// i cambi di modalità vanno in fila: due insieme lascerebbero il rilevatore in quella sbagliata
let codaModo = Promise.resolve();
function usaModo(r, m) {
  return codaModo = codaModo.catch(() => {}).then(async () => { if (modo !== m) { await r.setOptions({ runningMode: m }); modo = m; } });
}
const inPixel = (ris, w, h) => ris.landmarks[0] ? ris.landmarks[0].map(p => ({ x: p.x * w, y: p.y * h, v: p.visibility ?? 1 })) : null;

/* ---------- calcolo e disegno ---------- */
const mancanti = p => puntiDi(st.mov, st.lato).filter(i => p[i].v < VISIBILE);
const grezzo = (p, h) => gradi(st.mov, p, st.lato, h);

function disegna(c, p, m, lato, scala, maniglie) {
  c.lineCap = 'round';
  for (const [colore, spessore] of [['rgba(0,0,0,.55)', 9], ['#f47920', 5]]) {
    c.strokeStyle = colore; c.lineWidth = spessore * scala;
    for (const [a, b] of lineeDi(m, lato)) { c.beginPath(); c.moveTo(p[a].x, p[a].y); c.lineTo(p[b].x, p[b].y); c.stroke(); }
  }
  for (const i of puntiDi(m, lato)) {
    c.beginPath(); c.arc(p[i].x, p[i].y, (maniglie ? 11 : 7) * scala, 0, 7);
    c.fillStyle = maniglie ? 'rgba(255,255,255,.35)' : '#fff'; c.fill();
    c.lineWidth = 3 * scala; c.strokeStyle = '#fff'; c.stroke();
    if (maniglie) { c.beginPath(); c.arc(p[i].x, p[i].y, 2.5 * scala, 0, 7); c.fillStyle = '#f47920'; c.fill(); }
  }
}
function etichetta(c, testo, scala) {
  c.font = `700 ${30 * scala}px system-ui, sans-serif`;
  const w = c.measureText(testo).width;
  c.fillStyle = 'rgba(10,12,14,.78)'; c.fillRect(12 * scala, c.canvas.height - 58 * scala, w + 24 * scala, 46 * scala);
  c.fillStyle = '#fff'; c.fillText(testo, 24 * scala, c.canvas.height - 25 * scala);
}
const scalaDi = c => Math.max(c.width, c.height) / 900;

function azzeraLettura() {
  st.ultimi = []; st.valore = null; st.zero = 0; st.zeroFatto = false; st.voti = 0; st.inverti = 1;
}

let ultimoTempo = -1, occupato = false;
async function ciclo() {
  requestAnimationFrame(ciclo);
  if (occupato || st.pausa || video.readyState < 2 || !video.videoWidth || video.currentTime === ultimoTempo) return;
  occupato = true;
  try {
    const r = await caricaRilevatore();
    await usaModo(r, 'VIDEO');
    if (st.pausa) return;
    ultimoTempo = video.currentTime;
    const w = video.videoWidth, h = video.videoHeight;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.drawImage(video, 0, 0, w, h);
    orologio = Math.max(orologio + 1, performance.now());
    // si analizza il fotogramma già copiato, così punti e immagine coincidono
    const p = inPixel(r.detectForVideo(canvas, orologio), w, h);
    st.punti = p;
    aggiorna(p);
  } catch (e) {
    console.error(e); mostraAvviso('Il riconoscimento si è interrotto. Ricarica la pagina.');
  } finally { occupato = false; }
}

function mostraAvviso(t) { $('avviso').hidden = !t; if ($('avviso').textContent !== t) $('avviso').textContent = t || ''; }

function aggiorna(p) {
  const via = p ? mancanti(p) : null;
  if (!p || via.length) {
    st.ultimi = []; st.valore = null; $('valore').textContent = '–';
    mostraAvviso(p ? `Non vedo bene: ${via.map(i => NOMI[i]).join(', ')}` : 'Nessuna persona inquadrata');
    return;
  }
  // il verso si decide su più fotogrammi e resta bloccato durante la misura
  if (!st.misura && p[0].v > VISIBILE) { st.voti = Math.max(-8, Math.min(8, st.voti + verso(p, st.lato))); if (st.voti) st.h = Math.sign(st.voti); }
  st.ultimi.push(grezzo(p, st.h * st.inverti)); if (st.ultimi.length > 5) st.ultimi.shift();
  const lettura = mediana(st.ultimi);
  const pronto = !st.mov.azzera || st.zeroFatto;
  st.valore = pronto ? lettura - st.zero : null;
  $('valore').textContent = pronto ? grado(st.valore) : '–';

  const m = st.misura;
  if (m && st.ultimi.length >= 3) {
    if (m.iniziali.length < 8) { m.iniziali.push(st.valore); m.inizio = mediana(m.iniziali); }
    if (st.valore > m.max) {
      m.max = st.valore;
      if (st.valore > m.maxFoto + 1 || !m.foto) {   // foto pulita del punto massimo
        m.foto ??= document.createElement('canvas');
        m.foto.width = canvas.width; m.foto.height = canvas.height;
        m.foto.getContext('2d').drawImage(canvas, 0, 0);
        m.punti = p; m.maxFoto = st.valore;
      }
    }
    $('sotto').textContent = `da ${grado(m.inizio)} a ${grado(m.max)}`;
  } else if (!m) $('sotto').textContent = st.zeroFatto ? 'rispetto allo zero' : '';
  mostraAvviso(!pronto ? 'Metti il paziente in posizione neutra e premi «Imposta zero» o «Inizia misura»' : '');

  disegna(ctx, p, st.mov, st.lato, scalaDi(canvas));
  if (st.rec && pronto) etichetta(ctx, `${descrivi(st.mov)} ${st.lato.toUpperCase()}  ${grado(st.valore)}`, scalaDi(canvas));
}

/* ---------- fotocamera e file ---------- */
function fermaSorgente() {
  st.stream?.getTracks().forEach(t => t.stop()); st.stream = null;
  video.pause(); video.srcObject = null; video.removeAttribute('src'); video.load();
  if (st.urlVideo) URL.revokeObjectURL(st.urlVideo);
  st.urlVideo = null; ultimoTempo = -1; st.misura = null; azzeraLettura(); disegnaMisura();
}
function attiva(si) {
  $('avvio').hidden = si; $('boxValore').hidden = !si; $('rapidi').hidden = !si;
  for (const b of ['foto', 'misura', 'rec']) $(b).disabled = !si;
  $('gira').hidden = st.daFile; $('chiudiVideo').hidden = !st.daFile;
  mostraAvviso(si ? 'Preparo il riconoscimento…' : '');
}
async function apriCamera() {
  $('errore').textContent = ''; $('apri').disabled = true;
  try {
    if (!navigator.mediaDevices) throw new DOMException('', 'InsecureContext');
    fermaSorgente(); st.daFile = false;
    st.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: st.camera, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
    video.loop = false; video.srcObject = st.stream; await video.play();
    attiva(true);
    navigator.wakeLock?.request('screen').catch(() => {});
    navigator.storage?.persist?.().catch(() => {});
    await caricaRilevatore();
  } catch (e) {
    fermaSorgente(); attiva(false);
    $('errore').textContent = e.name === 'NotAllowedError' ? 'La fotocamera è bloccata: consenti l\'accesso nelle impostazioni del browser e riprova.'
      : e.name === 'NotFoundError' ? 'Non trovo una fotocamera su questo dispositivo.'
      : e.name === 'InsecureContext' ? 'La fotocamera funziona solo da un indirizzo https.'
      : 'Non riesco ad avviare la misura. Controlla la connessione e riprova.';
  } finally { $('apri').disabled = false; }
}
async function apriFile(f) {
  if (!f) return;
  if (f.type.startsWith('video')) {
    try {
      fermaSorgente(); st.daFile = true; st.urlVideo = URL.createObjectURL(f);
      video.src = st.urlVideo; video.loop = true; await video.play(); attiva(true); await caricaRilevatore();
    } catch (e) { fermaSorgente(); attiva(false); $('errore').textContent = 'Non riesco ad aprire questo video.'; }
    return;
  }
  st.pausa = true;
  toast('Analizzo la foto…');
  try {
    const img = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const r = await caricaRilevatore();
    await usaModo(r, 'IMAGE');
    const p = inPixel(r.detect(c), c.width, c.height);
    if (!p) { toast('Non riconosco una persona in questa foto'); st.pausa = false; return; }
    apriEditor({ foto: c, punti: p, inizio: null, h: Math.sign(verso(p, st.lato)) || 1, zero: 0, daGalleria: true });
  } catch (e) { console.error(e); st.pausa = false; toast('Non riesco ad aprire questa foto'); }
}

/* ---------- misura, foto, video ---------- */
function disegnaMisura() {
  $('misura').textContent = st.misura ? 'Fine misura' : 'Inizia misura';
  for (const id of ['movimento', 'zero', 'inverti', 'gira', 'galleria', 'foto']) $(id).disabled = !!st.misura || (id === 'foto' && !video.videoWidth);
  document.querySelectorAll('[data-lato]').forEach(b => { b.disabled = !!st.misura; });
}
function impostaZero() {
  if (!st.ultimi.length) { toast('Prima inquadra bene il paziente'); return false; }
  st.zero = mediana(st.ultimi); st.zeroFatto = true; return true;
}
$('misura').onclick = () => {
  if (!st.misura) {
    if (!st.ultimi.length) return toast('Prima inquadra bene il paziente');
    if (st.mov.azzera && !st.zeroFatto) impostaZero();
    st.misura = { iniziali: [], inizio: null, max: -Infinity, maxFoto: -Infinity, foto: null, punti: null };
    return disegnaMisura();
  }
  const m = st.misura; st.misura = null; disegnaMisura();
  if (!m.foto) return toast('Misura troppo breve: riprova');
  apriEditor({ foto: m.foto, punti: m.punti, inizio: m.inizio, h: st.h * st.inverti, zero: st.zero });
};
$('foto').onclick = async () => {
  if (!st.punti || st.valore === null) return toast('Prima inquadra bene il paziente');
  // il canvas contiene già le linee: si riprende l'immagine pulita e si rileva di nuovo su quella
  st.pausa = true;
  try {
    const c = document.createElement('canvas'); c.width = video.videoWidth; c.height = video.videoHeight;
    c.getContext('2d').drawImage(video, 0, 0);
    const r = await caricaRilevatore();
    await usaModo(r, 'IMAGE');
    const p = inPixel(r.detect(c), c.width, c.height) || st.punti;
    apriEditor({ foto: c, punti: p, inizio: null, h: st.h * st.inverti, zero: st.zero });
  } catch (e) { console.error(e); st.pausa = false; toast('Foto non riuscita: riprova'); }
};
$('zero').onclick = () => { if (impostaZero()) toast('Questa posizione ora vale 0°'); };
$('inverti').onclick = () => { st.inverti *= -1; st.ultimi = []; if (st.zeroFatto) { st.zero = 0; st.zeroFatto = false; } toast('Verso del movimento invertito'); };
$('gira').onclick = () => { if (st.rec) return toast('Ferma prima il video'); st.camera = st.camera === 'environment' ? 'user' : 'environment'; apriCamera(); };
$('chiudiVideo').onclick = () => { if (st.rec) return toast('Ferma prima il video'); apriCamera(); };

let fileVideo = null;
$('rec').onclick = () => {
  if (st.rec) return st.rec.stop();
  if (!window.MediaRecorder || !canvas.captureStream) return toast('Questo browser non registra video: aggiornalo');
  const tipo = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  const flusso = canvas.captureStream(30), pezzi = [];
  let rec;
  try { rec = new MediaRecorder(flusso, { ...(tipo && { mimeType: tipo }), videoBitsPerSecond: 5e6 }); } catch (e) { return toast('Registrazione non disponibile'); }
  const fine = setTimeout(() => rec.state !== 'inactive' && rec.stop(), MAX_VIDEO_MS);
  rec.ondataavailable = e => e.data.size && pezzi.push(e.data);
  rec.onstop = () => {
    clearTimeout(fine); flusso.getTracks().forEach(t => t.stop()); st.rec = null;
    $('rec').textContent = 'Video'; $('rec').classList.remove('attivo');
    if (!pezzi.length) return toast('Video vuoto: riprova');
    const mime = (rec.mimeType || tipo || 'video/mp4').split(';')[0];
    fileVideo = new File(pezzi, `goniometro-${Date.now()}.${mime.includes('mp4') ? 'mp4' : 'webm'}`, { type: mime });
    $('vidAnteprima').src = URL.createObjectURL(fileVideo); $('dlgVideo').showModal();
  };
  rec.start(1000); st.rec = rec;
  $('rec').textContent = 'Ferma video'; $('rec').classList.add('attivo');
};
$('vidSalva').onclick = () => condividi(fileVideo);
$('vidChiudi').onclick = () => $('dlgVideo').close();
$('dlgVideo').addEventListener('close', () => { URL.revokeObjectURL($('vidAnteprima').src); $('vidAnteprima').removeAttribute('src'); fileVideo = null; });

async function condividi(file) {
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer:coarse)').matches) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

/* ---------- foto con punti da correggere ---------- */
// ed: {foto, punti, inizio, h, zero, mov, lato, salvata?}
let ed = null, presa = null;
const edC = $('edCanvas'), edCtx = edC.getContext('2d');
const edGradi = () => gradi(ed.mov, ed.punti, ed.lato, ed.h) - ed.zero;

function apriEditor(d) {
  st.pausa = true;
  ed = { mov: st.mov, lato: st.lato, ...d };
  ed.valido = !(ed.daGalleria && ed.mov.azzera);
  edC.width = ed.foto.width; edC.height = ed.foto.height;
  $('edTitolo').textContent = `${descrivi(ed.mov)} ${ed.lato.toUpperCase()}`;
  $('edNota').value = ed.salvata?.nota || '';
  $('edElimina').hidden = !ed.salvata; $('edSalva').textContent = ed.salvata ? 'Salva modifiche' : 'Salva misura';
  $('edSalva').disabled = !ed.valido;
  $('edAiuto').textContent = ed.valido ? 'Se un punto non è sull\'articolazione, trascinalo: i gradi si aggiornano.'
    : 'Questo movimento parte da uno zero in posizione neutra: misuralo dalla fotocamera o da un video, non da una foto sola.';
  disegnaEditor(); $('editor').showModal();
}
function disegnaEditor(pulita) {
  edCtx.drawImage(ed.foto, 0, 0);
  disegna(edCtx, ed.punti, ed.mov, ed.lato, scalaDi(edC), !pulita);
  const v = edGradi();
  $('edValore').textContent = ed.valido ? grado(v) : '–';
  $('edDettaglio').textContent = ed.valido && ed.inizio !== null ? `partenza ${grado(ed.inizio)} · escursione ${grado(diff(v, ed.inizio))}` : '';
}
// posizione del dito in pixel dell'immagine (object-fit: contain)
function posizione(e) {
  const r = edC.getBoundingClientRect(), k = Math.min(r.width / edC.width, r.height / edC.height);
  return { x: (e.clientX - r.left - (r.width - edC.width * k) / 2) / k, y: (e.clientY - r.top - (r.height - edC.height * k) / 2) / k };
}
// Il punto si muove insieme al dito senza saltarci sotto, così resta visibile.
edC.onpointerdown = e => {
  const q = posizione(e);
  const i = puntiDi(ed.mov, ed.lato).reduce((a, b) => dist(ed.punti[a], q) <= dist(ed.punti[b], q) ? a : b);
  presa = { i, dx: ed.punti[i].x - q.x, dy: ed.punti[i].y - q.y }; edC.setPointerCapture(e.pointerId);
};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
edC.onpointermove = e => {
  if (!presa) return;
  const q = posizione(e), lim = (v, m) => Math.max(0, Math.min(m, v));
  ed.punti = ed.punti.slice();
  ed.punti[presa.i] = { x: lim(q.x + presa.dx, edC.width), y: lim(q.y + presa.dy, edC.height), v: 1 };
  disegnaEditor();
};
edC.onpointerup = edC.onpointercancel = () => { presa = null; };

const inBlob = (c, q = .88) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('foto')), 'image/jpeg', q));
$('edSalva').onclick = async () => {
  let codice = (ed.salvata?.codice || $('codice').value).trim().toUpperCase();
  if (!codice) {
    codice = (prompt('Codice paziente (meglio iniziali o un numero, non il nome intero):') || '').trim().toUpperCase().slice(0, 30);
    if (!codice) return;
    $('codice').value = codice;
  }
  $('edSalva').disabled = true;
  try {
    const m = {
      id: ed.salvata?.id || crypto.randomUUID(), data: ed.salvata?.data || Date.now(), codice, mov: ed.mov.id, lato: ed.lato,
      inizio: ed.inizio, max: edGradi(), nota: $('edNota').value.trim(), h: ed.h, zero: ed.zero,
      punti: ed.punti.map(p => ({ x: p.x, y: p.y, v: p.v })), foto: await (await inBlob(ed.foto)).arrayBuffer()
    };
    await archivio('readwrite', s => s.put(m));
    $('editor').close(); toast('Misura salvata sul telefono'); await mostraStorico(codice);
  } catch (e) { console.error(e); toast('Non salvata: lo spazio del telefono potrebbe essere pieno'); }
  finally { $('edSalva').disabled = false; }
};
$('edCondividi').onclick = async () => {
  disegnaEditor(true);
  const t = ed.valido ? `${descrivi(ed.mov)} ${ed.lato.toUpperCase()}  ${grado(edGradi())}` : descrivi(ed.mov);
  etichetta(edCtx, t, scalaDi(edC));
  const b = await inBlob(edC, .92); disegnaEditor();
  condividi(new File([b], `goniometro-${ed.mov.id}-${ed.lato}-${Date.now()}.jpg`, { type: 'image/jpeg' }));
};
$('edElimina').onclick = async () => {
  if (!confirm('Eliminare questa misura e la sua foto?')) return;
  await archivio('readwrite', s => s.delete(ed.salvata.id)); $('editor').close(); mostraStorico($('filtro').value);
};
$('edChiudi').onclick = () => $('editor').close();
$('editor').addEventListener('close', () => { ed = null; presa = null; st.ultimi = []; st.pausa = false; });

/* ---------- storico e confronti ---------- */
const el = (tag, prop = {}, ...figli) => { const n = Object.assign(document.createElement(tag), prop); n.append(...figli); return n; };
let urlFoto = [];
async function mostraStorico(scelto) {
  const dati = await tutte(), codici = [...new Set(dati.map(m => m.codice))].sort();
  $('codici').replaceChildren(...codici.map(c => el('option', { value: c })));
  const attuale = codici.includes(scelto) ? scelto : codici.includes($('filtro').value) ? $('filtro').value : codici[0];
  $('filtro').replaceChildren(...codici.map(c => el('option', { value: c, textContent: c, selected: c === attuale })));
  $('filtro').hidden = !codici.length;
  urlFoto.forEach(u => URL.revokeObjectURL(u)); urlFoto = [];
  const box = $('elenco'); box.replaceChildren();
  if (!codici.length) return box.append(el('p', { className: 'vuoto', textContent: 'Ancora nessuna misura. Fanne una dalla scheda Misura: la ritrovi qui, con i confronti.' }));
  const sue = dati.filter(m => m.codice === attuale);
  for (const mv of MOVIMENTI) {
    const g = sue.filter(m => m.mov === mv.id); if (!g.length) continue;
    const sez = el('section', { className: 'gruppo' }, el('h3', { textContent: descrivi(mv) }));
    const dx = g.find(m => m.lato === 'dx'), sx = g.find(m => m.lato === 'sx');
    if (dx && sx) {
      const a = Math.round(dx.max), b = Math.round(sx.max), d = Math.abs(a - b);
      const perc = a > 0 && b > 0 ? ` (${Math.round(d / Math.max(a, b) * 100)}%)` : '';
      sez.append(el('p', { className: 'confronto', textContent: d ? `Destra ${a}°, sinistra ${b}°: ${a > b ? 'sinistra' : 'destra'} ha ${d}° in meno${perc}` : `Destra e sinistra uguali: ${a}°` }));
    }
    for (const lato of ['dx', 'sx']) {
      const serie = g.filter(m => m.lato === lato);
      if (serie.length > 2) {
        const d = Math.round(serie[0].max) - Math.round(serie.at(-1).max);
        sez.append(el('p', { className: 'confronto', textContent: `${lato.toUpperCase()}: ${segno(d)} dalla prima misura (${quando(serie.at(-1).data)})` }));
      }
      serie.forEach((m, i) => {
        const u = URL.createObjectURL(new Blob([m.foto], { type: 'image/jpeg' })); urlFoto.push(u);
        const testo = el('div', {}, `${lato.toUpperCase()} · ${quando(m.data)}`);
        const info = [m.inizio !== null ? `da ${grado(m.inizio)}, escursione ${grado(diff(m.max, m.inizio))}` : 'da foto', m.nota].filter(Boolean).join(' · ');
        testo.append(el('div', { className: 'piccolo', textContent: info }));
        const destra = el('span', {}, el('b', { textContent: grado(m.max) }));
        if (serie[i + 1]) {
          const d = Math.round(m.max) - Math.round(serie[i + 1].max);
          destra.append(' ', el('span', { className: d > 0 ? 'su' : d < 0 ? 'giu' : '', textContent: segno(d), title: 'rispetto alla misura precedente' }));
        }
        sez.append(el('button', { className: 'riga', onclick: () => riapri(m) }, el('img', { src: u, alt: '' }), testo, destra));
      });
    }
    box.append(sez);
  }
  box.append(el('button', { className: 'btn rosso', textContent: `Elimina tutte le misure di ${attuale}`, onclick: async () => {
    if (!confirm(`Eliminare tutte le ${sue.length} misure di ${attuale}? Non si può annullare.`)) return;
    await archivio('readwrite', s => { sue.forEach(m => s.delete(m.id)); }); mostraStorico();
  } }));
}
async function riapri(m) {
  const img = await createImageBitmap(new Blob([m.foto], { type: 'image/jpeg' }));
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
  apriEditor({ foto: c, punti: m.punti, inizio: m.inizio, h: m.h, zero: m.zero, mov: trova(m.mov), lato: m.lato, salvata: m });
}
$('filtro').onchange = () => mostraStorico($('filtro').value);

/* ---------- copie ---------- */
const giorno = () => new Date().toLocaleDateString('sv-SE');
const inBase64 = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(new Blob([b])); });
$('esporta').onclick = async () => {
  const d = await tutte(); if (!d.length) return toast('Non ci sono misure da salvare');
  const misure = await Promise.all(d.map(async m => ({ ...m, foto: await inBase64(m.foto) })));
  condividi(new File([JSON.stringify({ app: 'goniometro', versione: 1, misure })], `goniometro-copia-${giorno()}.json`, { type: 'application/json' }));
};
$('ripristina').onclick = () => $('fileCopia').click();
$('fileCopia').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d.app !== 'goniometro' || !Array.isArray(d.misure)) throw 0;
    const misure = d.misure.map(m => {
      if (!trova(m.mov) || !['dx', 'sx'].includes(m.lato) || !Number.isFinite(m.max) || !Number.isFinite(m.data) || !m.id || !m.codice || m.punti?.length !== 33) throw 0;
      return { ...m, codice: String(m.codice), foto: Uint8Array.from(atob(m.foto), c => c.charCodeAt(0)).buffer };
    });
    await archivio('readwrite', s => { misure.forEach(m => s.put(m)); });
    toast(`${misure.length} misure ripristinate`); mostraStorico();
  } catch (err) { toast('Questo file non è una copia valida: non ho cambiato nulla'); }
};
$('csv').onclick = async () => {
  const d = await tutte(); if (!d.length) return toast('Non ci sono misure da salvare');
  // l'apice evita che Excel esegua come formula un testo che inizia con = + - @
  const q = v => `"${String(v).replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"`;
  const righe = d.map(m => { const mv = trova(m.mov); return [q(m.codice), q(quando(m.data)), q(mv.gruppo), q(mv.nome), m.lato.toUpperCase(), m.inizio === null ? '' : Math.round(m.inizio), Math.round(m.max), m.inizio === null ? '' : diff(m.max, m.inizio), q(m.nota)].join(';'); });
  condividi(new File(['\ufeff' + ['Codice;Data;Articolazione;Movimento;Lato;Partenza;Massimo;Escursione;Nota', ...righe].join('\r\n')], `goniometro-${giorno()}.csv`, { type: 'text/csv' }));
};

/* ---------- comandi generali ---------- */
for (const g of [...new Set(MOVIMENTI.map(m => m.gruppo))]) {
  $('movimento').append(el('optgroup', { label: g }, ...MOVIMENTI.filter(m => m.gruppo === g).map(m => el('option', { value: m.id, textContent: `${g}: ${m.nome.toLowerCase()} (${m.vista === 'lato' ? 'di lato' : 'di fronte'})` }))));
}
$('movimento').onchange = e => { st.mov = trova(e.target.value); azzeraLettura(); if (st.mov.nota) toast(st.mov.nota); };
document.querySelectorAll('[data-lato]').forEach(b => { b.onclick = () => {
  st.lato = b.dataset.lato; azzeraLettura();
  document.querySelectorAll('[data-lato]').forEach(x => x.setAttribute('aria-pressed', x === b));
}; });
function scheda(storico) {
  if (storico && (st.misura || st.rec)) return toast('Prima termina la misura o il video');
  $('vMisura').hidden = storico; $('vStorico').hidden = !storico;
  $('tabMisura').setAttribute('aria-selected', !storico); $('tabStorico').setAttribute('aria-selected', storico);
  st.pausa = storico;
  if (storico) mostraStorico($('codice').value.trim().toUpperCase());
}
$('tabMisura').onclick = () => scheda(false);
$('tabStorico').onclick = () => scheda(true);
$('editor').addEventListener('close', () => { st.pausa = !$('vStorico').hidden; });
$('apri').onclick = apriCamera;
$('importa').onclick = () => $('file').click();
$('galleria').onclick = () => { if (st.misura || st.rec) return toast('Prima termina la misura o il video'); $('file').click(); };
$('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; apriFile(f); };
// Tornando all'app, iPhone può aver spento la fotocamera: la si riapre.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !st.stream) return;
  if (st.stream.getVideoTracks()[0].readyState === 'ended') apriCamera(); else video.play().catch(() => {});
});
mostraStorico().catch(() => toast('Archivio non disponibile: non usare la navigazione privata'));
ciclo();
