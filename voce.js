// Voce italiana del telefono e gemiti di fatica fatti al volo, senza file audio.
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
  if (AC) { ctx ||= new AC(); if (ctx.state !== 'running') ctx.resume(); }
}

// Su iPhone la voce parte solo se la prima volta nasce da un tocco: una frase vuota la sblocca in silenzio.
export function sbloccaVoce() {
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}

export function parla(testo, { inizio, fine }) {
  if (!synth) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(testo);
  u.lang = 'it-IT';
  if (voce) u.voice = voce;
  u.rate = 1.02;
  u.pitch = 0.9 + Math.random() * 0.35;
  u.onstart = inizio;
  u.onend = u.onerror = () => { if (corrente === u) fine(); };
  corrente = u; // senza riferimento alcuni browser la interrompono
  synth.speak(u);
  return true;
}
export function zitto() { synth?.cancel(); }

// Un «uuungh» da trasloco: dente di sega filtrato sulle risonanze di una vocale.
const TIPI = [
  { f: [105, 150, 85], d: 0.8, v: [420, 950, 2400] },
  { f: [140, 175, 95], d: 0.65, v: [560, 850, 2500] },
  { f: [90, 120, 70], d: 1.1, v: [330, 800, 2300] },
  { f: [160, 120, 110], d: 0.55, v: [650, 1050, 2600] },
];
export function gemito(n) {
  if (!ctx || ctx.state !== 'running') return;
  const { f, d, v } = TIPI[n % TIPI.length], t = ctx.currentTime + 0.01;
  const osc = ctx.createOscillator(), trem = ctx.createOscillator(), tg = ctx.createGain(), out = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(f[0], t);
  osc.frequency.linearRampToValueAtTime(f[1], t + d * 0.35);
  osc.frequency.linearRampToValueAtTime(f[2], t + d);
  trem.frequency.value = 17; tg.gain.value = 7;
  trem.connect(tg).connect(osc.frequency);
  v.forEach((hz, i) => {
    const b = ctx.createBiquadFilter(), g = ctx.createGain();
    b.type = 'bandpass'; b.frequency.value = hz; b.Q.value = 7;
    g.gain.value = [1, 0.6, 0.2][i];
    osc.connect(b).connect(g).connect(out);
  });
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.9, t + 0.07);
  out.gain.setValueAtTime(0.9, t + d * 0.55);
  out.gain.exponentialRampToValueAtTime(0.0001, t + d);
  out.connect(ctx.destination);
  osc.start(t); trem.start(t); osc.stop(t + d); trem.stop(t + d);
}

export function toc() {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.07);
  g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.11);
}
