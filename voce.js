// Suoni: frasi registrate, voce del telefono per i testi scritti al momento, rumore dei pezzi.
let ctx, voce, corrente;
const synth = window.speechSynthesis;

function scegliVoce() {
  const it = (synth?.getVoices() || []).filter((v) => /^it/i.test(v.lang));
  voce = it.find((v) => /google|premium|enhanced|natural/i.test(v.name)) || it[0] || null;
}
if (synth) { scegliVoce(); synth.addEventListener?.('voiceschanged', scegliVoce); }

// I telefoni bloccano l'audio finché non si tocca lo schermo: va chiamata dentro un tocco.
export function sblocca() {
  const AC = window.AudioContext || window.webkitAudioContext;
  // Su iPhone fa sentire l'audio anche con la levetta su silenzioso (iOS 17 o successivo)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* non supportato */ }
  if (AC) { ctx ||= new AC(); if (ctx.state !== 'running') ctx.resume(); }
}

// Su iPhone la voce parte solo se la prima volta nasce da un tocco: una frase vuota la sblocca in silenzio.
export function sbloccaVoce() {
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}

// Registrazioni: si scaricano all'ingresso e suonano dallo stesso canale già sbloccato dal tocco.
const pronte = new Map();
export function carica(file) {
  if (!ctx) return Promise.reject(new Error('audio non disponibile'));
  if (!pronte.has(file)) {
    const p = fetch(file).then((r) => { if (!r.ok) throw new Error(file); return r.arrayBuffer(); })
      .then((b) => new Promise((si, no) => ctx.decodeAudioData(b, si, no)));
    p.catch(() => pronte.delete(file)); // al prossimo uso riprova
    pronte.set(file, p);
  }
  return pronte.get(file);
}

let turno = 0, sorgente = null, parlando = false;
export function zitto() {
  turno++;
  parlando = false;
  synth?.cancel();
  if (sorgente) { sorgente.onended = null; try { sorgente.stop(); } catch { /* già finita */ } sorgente = null; }
}
async function suona(file, fine) {
  const mio = turno, b = await carica(file);
  if (mio !== turno) return; // nel frattempo è partita un'altra frase
  const s = ctx.createBufferSource();
  s.buffer = b;
  s.connect(ctx.destination);
  s.onended = () => { if (sorgente === s) { sorgente = null; fine(); } };
  sorgente = s;
  s.start();
}
export function parla(testo, file, { inizio, fine }) {
  zitto();
  parlando = true;
  const mio = turno, basta = () => { if (mio === turno) { parlando = false; fine(); } };
  if (!file) return leggi(testo, inizio, basta);
  inizio();
  suona(file, basta).catch(() => { if (mio === turno) leggi(testo, inizio, basta); });
}
function leggi(testo, inizio, fine) {
  if (!synth) return fine();
  const u = new SpeechSynthesisUtterance(testo);
  u.lang = 'it-IT';
  if (voce) u.voice = voce;
  u.onstart = inizio;
  u.onend = u.onerror = () => { if (corrente === u) fine(); };
  corrente = u; // senza riferimento alcuni browser la interrompono
  synth.speak(u);
}
// Un verso non interrompe mai una frase.
export function verso(file) {
  if (parlando) return;
  zitto();
  suona(file, () => {}).catch(() => {});
}

export function toc() {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.07);
  g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.11);
}
