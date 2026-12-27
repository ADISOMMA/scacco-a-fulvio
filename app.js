import { Chess } from './vendor/chess.js?v=3';
import { FRASI, AUDIO, VERSI, TELECOMANDO, ATTESE, GEMITI } from './frasi.js?v=3';
import { pezzo, PICCIONE } from './disegni.js?v=3';
import { sblocca, sbloccaVoce, carica, parla, zitto, verso, toc } from './voce.js?v=3';

// Indirizzi: #a=CODICE è il link di Alessandro, #f=CODICE quello di Fulvio, #prova è l'assaggio contro il computer.
const app = document.getElementById('app');
const $ = (q, el = app) => el.querySelector(q);
const [, ruoloUrl, codice] = location.hash.match(/^#(a|f)=([a-z0-9]{8,20})$/) || [];
const prova = location.hash === '#prova';
const ruolo = prova ? 'f' : ruoloUrl;
const NOMI = { a: 'Alessandro', f: 'Fulvio' };
const altro = ruolo === 'a' ? 'f' : 'a';
const linkPer = (r) => location.href.split('#')[0] + `#${r}=${codice}`;
window.addEventListener('hashchange', () => location.reload());

// ---------- Stato della partita ----------
// n = numero della partita, m = mosse, r = chi si è arreso ('w'/'b') o 'patta', d = chi ha proposto patta
let S = { n: 1, m: [], r: null, d: null };
let G = new Chess(), storia = [];
let rete = null, inLinea = false, presenteFino = 0, partito = false;
let presa = null, muto = false, avvisatoMuto = false, daQuando = Date.now(), battute = 0;
const chiave = 'fulvio:' + (codice || 'prova');

// Nelle partite dispari Fulvio ha il bianco, poi si alterna.
const coloreDi = (r) => ((S.n % 2 === 1) === (r === 'f') ? 'w' : 'b');
const mio = () => coloreDi(ruolo);
const finita = () => !!S.r || G.isGameOver();
const toccaAMe = () => !finita() && G.turn() === mio();

function rigioca(s) {
  if (!s || !Number.isInteger(s.n) || s.n < 1 || !Array.isArray(s.m) || s.m.length > 1200) return null;
  if (![null, 'w', 'b', 'patta'].includes(s.r) || ![null, 'w', 'b'].includes(s.d)) return null;
  const g = new Chess(), h = [];
  try {
    for (const u of s.m) h.push(g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }));
  } catch { return null; } // mossa impossibile: stato da ignorare
  return { g, h };
}
// Vince sempre lo stato più avanti; a parità una regola fissa, così i due telefoni si accordano.
function confronta(a, b) {
  const peso = (s) => (s.r ? 2 : s.d ? 1 : 0);
  return a.n - b.n || a.m.length - b.m.length || peso(a) - peso(b) || Math.sign(a.m.join().localeCompare(b.m.join())) || (a.r || '').localeCompare(b.r || '') || (a.d || '').localeCompare(b.d || '');
}
function adotta(s, { muta = false } = {}) {
  const nuovo = rigioca(s);
  if (!nuovo) return false;
  const prima = S, eraFinita = finita();
  S = { n: s.n, m: [...s.m], r: s.r, d: s.d };
  G = nuovo.g; storia = nuovo.h;
  presa = null;
  if (prima.n !== S.n || prima.m.length !== S.m.length) { daQuando = Date.now(); battute = 0; }
  try { localStorage.setItem(chiave, JSON.stringify(S)); } catch { /* memoria del browser non disponibile */ }
  if (!partito) return true;
  disegna();
  if (muta) return true;
  if (S.m.length > prima.m.length || S.n > prima.n) { if (S.m.length) { toc(); commenta(); } }
  else if (finita() && !eraFinita) commentaFine();
  return true;
}
function cambia(s) { adotta(s); rete?.salva(S); }
function daRete(s, rispondi) {
  if (!rigioca(s)) return;
  const c = confronta(s, S);
  if (c > 0) adotta(s);
  else if (c < 0 && rispondi) rete?.salva(S, false);
}

// ---------- Telecronaca ----------
let spegni;
function di(testo) {
  // Il piccione c'è solo sullo schermo di Alessandro: Fulvio sente la voce e basta.
  const box = $('.telecronaca');
  if (box) $('.fumetto', box).textContent = testo;
  clearTimeout(spegni);
  const fine = () => box?.classList.remove('parla');
  if (muto) return fine();
  box?.classList.add('parla');
  spegni = setTimeout(fine, 9000);
  parla(testo, Object.hasOwn(AUDIO, testo) ? AUDIO[testo] : null, { inizio: () => box?.classList.add('parla'), fine });
}
const seme = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// Stessa battuta sui due telefoni, senza ripetizioni finché l'elenco non è finito.
function frase(tipo, giro = S.m.length >> 1) {
  let h = seme(`${codice}${tipo}${S.n}`);
  const l = [...FRASI[tipo]];
  for (let i = l.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [l[i], l[j]] = [l[j], l[i]]; }
  return l[giro % l.length];
}
function commentaFine() {
  if (G.isCheckmate()) di(frase(G.turn() === coloreDi('f') ? 'perde' : 'vince'));
  else if (S.r && S.r !== 'patta') di(S.r === coloreDi('f') ? frase('siArrende') : frase('vince'));
  else di(frase('patta'));
}
function commenta() {
  if (finita()) return commentaFine();
  const u = storia.at(-1), diFulvio = u.color === coloreDi('f');
  if (diFulvio) di(frase(G.inCheck() ? 'scacco' : u.captured ? 'mangia' : 'mossa'));
  else if (u.captured) di(frase('subisce'));
  else if (G.inCheck()) di(frase('sottoScacco'));
}
// Le battute casuali o a tempo nascono sul telefono di Fulvio e arrivano anche ad Alessandro.
function diFulvio(testo) { di(testo); rete?.manda({ k: 'eco', t: testo }, true); }
setInterval(() => {
  if (!partito || ruolo !== 'f' || document.hidden || !toccaAMe() || battute >= ATTESE.length) return;
  if ((Date.now() - daQuando) / 1000 >= ATTESE[battute]) diFulvio(FRASI.pensa[battute++ % FRASI.pensa.length]);
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { daQuando = Date.now(); battute = 0; if (partito) sblocca(); } else zitto(); });

// ---------- Mosse ----------
const mosseDa = (casa) => G.moves({ square: casa, verbose: true });
function prendi(casa) {
  presa = casa;
  if (ruolo === 'f' && !muto && Math.random() < GEMITI) { const n = Math.floor(Math.random() * VERSI.length); verso(VERSI[n]); rete?.manda({ k: 'gemito', n }); }
}
async function prova_mossa(da, a) {
  const possibili = mosseDa(da).filter((m) => m.to === a);
  if (!possibili.length) return false;
  let p = '';
  if (possibili[0].promotion) { p = await chiediPromozione(); if (!p || !toccaAMe()) return true; }
  cambia({ ...S, m: [...S.m, da + a + p], d: null });
  if (prova && !finita()) setTimeout(() => {
    if (finita() || toccaAMe()) return;
    const tutte = G.moves({ verbose: true }), mangia = tutte.filter((m) => m.captured), l = mangia.length && Math.random() < 0.6 ? mangia : tutte;
    const m = l[Math.floor(Math.random() * l.length)];
    cambia({ ...S, m: [...S.m, m.from + m.to + (m.promotion || '')], d: null });
  }, 3800);
  return true;
}
async function tocca(casa) {
  if (!toccaAMe()) return;
  const p = G.get(casa);
  if (presa && presa !== casa) {
    if (await prova_mossa(presa, casa)) return;
    if (!p || p.color !== mio()) { if (ruolo === 'f') diFulvio(FRASI.vietata[Math.floor(Math.random() * FRASI.vietata.length)]); presa = null; return colora(); }
  }
  if (presa === casa) presa = null;
  else if (p?.color === mio()) prendi(casa);
  colora();
}

function attivaScacchiera(b) {
  let giu = null;
  const casaDa = (x, y) => document.elementFromPoint(x, y)?.closest?.('.casa')?.dataset.c;
  b.addEventListener('pointerdown', (e) => {
    const c = casaDa(e.clientX, e.clientY);
    if (!c || giu) return;
    e.preventDefault();
    sblocca();
    const suo = toccaAMe() && G.get(c)?.color === mio();
    giu = { id: e.pointerId, c, x: e.clientX, y: e.clientY, suo, gia: presa === c, copia: null };
    b.setPointerCapture(e.pointerId);
    if (suo && !giu.gia) { prendi(c); colora(); }
  });
  b.addEventListener('pointermove', (e) => {
    if (!giu || e.pointerId !== giu.id || !giu.suo) return;
    if (!giu.copia) {
      if (Math.hypot(e.clientX - giu.x, e.clientY - giu.y) < 8 || presa !== giu.c) return;
      const o = $(`[data-c=${giu.c}] .pz`);
      if (!o) return;
      giu.lato = o.getBoundingClientRect().width * 1.25;
      giu.copia = o.cloneNode(true);
      giu.copia.classList.add('trascino');
      giu.copia.style.width = giu.copia.style.height = giu.lato + 'px';
      document.body.append(giu.copia);
      o.classList.add('via');
    }
    giu.copia.style.transform = `translate(${e.clientX - giu.lato / 2}px, ${e.clientY - giu.lato * 0.7}px)`;
  });
  const su = async (e) => {
    if (!giu || e.pointerId !== giu.id) return;
    const g = giu; giu = null;
    g.copia?.remove();
    $('.pz.via')?.classList.remove('via');
    if (e.type === 'pointercancel') return;
    const c = casaDa(e.clientX, e.clientY);
    if (g.copia) { if (c && c !== g.c && presa === g.c) await tocca(c); }
    else if (g.suo) { if (g.gia) { presa = null; colora(); } }
    else await tocca(g.c);
  };
  b.addEventListener('pointerup', su);
  b.addEventListener('pointercancel', su);
  // Tastiera e lettori di schermo: il clic senza puntatore ha detail 0
  b.addEventListener('click', (e) => { const c = e.target.closest('.casa')?.dataset.c; if (c && e.detail === 0) { sblocca(); tocca(c); } });
}

// ---------- Schermo ----------
const NOMI_PEZZI = { p: 'pedone', r: 'torre', n: 'cavallo', b: 'alfiere', q: 'donna', k: 're' };
function disegna() {
  const giro = mio() === 'b', b = $('.scacchiera'), fuoco = document.activeElement?.dataset?.c;
  const righe = [8, 7, 6, 5, 4, 3, 2, 1], col = [...'abcdefgh'];
  if (giro) { righe.reverse(); col.reverse(); }
  b.innerHTML = righe.flatMap((r, i) => col.map((c, j) => {
    const id = c + r, p = G.get(id);
    return `<button class="casa ${(col.indexOf(c) + i) % 2 ? 'sc' : ''}" data-c="${id}" aria-label="${id}${p ? `, ${NOMI_PEZZI[p.type]} ${p.color === 'w' ? 'bianco' : 'nero'}` : ''}">${j ? '' : `<small class="r">${r}</small>`}${i < 7 ? '' : `<small class="c">${c}</small>`}${p ? pezzo(p.type, p.color) : ''}</button>`;
  })).join('');
  if (fuoco) $(`[data-c=${fuoco}]`)?.focus();
  colora();
  scivola();
  contorno();
}
let ultimaVista = '';
function scivola() {
  const u = storia.at(-1), id = `${S.n}:${S.m.length}`;
  if (!u || id === ultimaVista) return;
  ultimaVista = id;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const da = $(`[data-c=${u.from}]`).getBoundingClientRect(), a = $(`[data-c=${u.to}]`);
  const r = a.getBoundingClientRect();
  a.style.zIndex = 3;
  $('.pz', a)?.animate([{ transform: `translate(${da.x - r.x}px, ${da.y - r.y}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.finally(() => { a.style.zIndex = ''; });
}
function colora() {
  const u = storia.at(-1), possibili = presa ? mosseDa(presa).map((m) => m.to) : [];
  for (const el of app.querySelectorAll('.casa')) {
    const c = el.dataset.c, p = G.get(c), k = el.classList;
    k.toggle('ultima', !!u && (c === u.from || c === u.to));
    k.toggle('presa', c === presa);
    k.toggle('puo', possibili.includes(c));
    k.toggle('piena', !!p);
    k.toggle('scacco', G.inCheck() && p?.type === 'k' && p.color === G.turn());
  }
}
function esito() {
  if (G.isCheckmate()) return `Scacco matto: vince ${NOMI[G.turn() === coloreDi('f') ? 'a' : 'f']}`;
  if (S.r === 'patta') return 'Patta, d\'accordo tutti e due';
  if (S.r) return `${NOMI[S.r === coloreDi('f') ? 'f' : 'a']} si è arreso`;
  if (G.isStalemate()) return 'Stallo: patta';
  return 'Patta';
}
function contorno() {
  const presente = prova || Date.now() < presenteFino;
  for (const r of ['a', 'f']) {
    const el = $(`.chi[data-r=${r}]`), presi = storia.filter((m) => m.captured && m.color === coloreDi(r)).map((m) => m.captured).sort((x, y) => 'pnbrq'.indexOf(x) - 'pnbrq'.indexOf(y));
    const su = r === ruolo ? prova || inLinea : presente;
    el.innerHTML = `<span class="pallino ${su ? 'su' : ''}"></span><span>${prova && r === 'a' ? 'Computer' : NOMI[r]}${su ? '' : ' <small>(non collegato)</small>'}</span>${!finita() && G.turn() === coloreDi(r) ? `<span class="turno">${r === ruolo ? 'Tocca a te' : 'Sta pensando'}</span>` : ''}<span class="presi">${presi.map((t) => pezzo(t, coloreDi(r) === 'w' ? 'b' : 'w')).join('')}</span>`;
  }
  $('.fine').hidden = !finita();
  if (finita()) $('.fine h2').textContent = esito();
  const sug = $('.suggerisci'); if (sug) sug.hidden = finita();
  $('.arrendi').hidden = finita() || !S.m.length;
  $('.patta').hidden = finita() || !S.m.length || prova;
  $('.patta').disabled = !!S.d;
  $('.patta').textContent = S.d === mio() ? 'Patta proposta' : 'Proponi patta';
  $('.offerta').hidden = finita() || !S.d || S.d === mio();
  const inv = $('.invito'); if (inv) inv.hidden = presente || S.m.length > 1;
  const tele = $('.tele'); if (tele) for (const b of tele.querySelectorAll('button')) b.disabled = !presente;
  const nota = $('.nota'); if (nota) nota.textContent = presente ? 'Parte subito sul suo telefono.' : 'Si attiva quando Fulvio è collegato.';
  document.title = toccaAMe() ? 'Tocca a te! Scacchi' : 'Scacchi';
}

function finestra(html) {
  return new Promise((ok) => {
    const d = document.createElement('dialog');
    d.innerHTML = html;
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) d.close(b.value); });
    d.addEventListener('close', () => { d.remove(); ok(d.returnValue); });
    document.body.append(d);
    d.showModal();
  });
}
const chiediPromozione = () => finestra(`<h2>In cosa lo trasformi?</h2><div class="scelte promo">${['q', 'r', 'b', 'n'].map((t) => `<button value="${t}" aria-label="${NOMI_PEZZI[t]}">${pezzo(t, mio())}</button>`).join('')}</div>`);
const conferma = async (t, si) => await finestra(`<h2>${t}</h2><div class="scelte"><button value="si" class="forte">${si}</button><button value="">No, continuo</button></div>`) === 'si';

async function condividi(b) {
  const url = linkPer('f'), text = 'Facciamo una partita a scacchi?';
  if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* annullato */ } return; }
  try { await navigator.clipboard.writeText(url); b.textContent = 'Link copiato'; } catch { prompt('Copia il link per Fulvio:', url); }
}

function tavolo() {
  app.innerHTML = `<div class="gioco">
    ${ruolo === 'a' ? `<div class="telecronaca">${PICCIONE}<p class="fumetto" aria-live="polite"></p></div>` : ''}
    <div class="chi" data-r="${altro}"></div>
    <div class="scacchiera" role="group" aria-label="Scacchiera"></div>
    <div class="chi" data-r="${ruolo}"></div>
    <div class="avviso fine" hidden><h2></h2><button class="forte rivincita">Rivincita</button></div>
    <div class="avviso offerta" hidden><p>${NOMI[altro]} propone la patta. Accetti, oppure muovi e si continua.</p><div class="riga2"><button class="piccolo accetta">Accetta la patta</button></div></div>
    ${ruolo === 'a' ? '<div class="avviso invito"><p>Manda il link a Fulvio: appena lo apre si gioca. Muove lui per primo.</p><button class="forte">Invita Fulvio</button></div>' : ''}
    <div class="comandi">${ruolo === 'f' ? '<button class="piccolo suggerisci">Suggerisci mossa</button>' : ''}<button class="piccolo patta">Proponi patta</button><button class="piccolo arrendi">Mi arrendo</button><button class="piccolo muto">Muto</button></div>
    ${ruolo === 'a' ? `<section class="tele"><h2>Fallo sentire a Fulvio</h2><form><input maxlength="140" aria-label="Frase da far dire al piccione" placeholder="Scrivi e il piccione lo dice"><button class="forte">Dillo</button></form><p class="nota"></p><div class="pronte">${TELECOMANDO.map((t) => `<button class="piccolo">${t}</button>`).join('')}</div></section>` : ''}
    ${prova ? '<a class="btn" style="text-align:center" href="./">Torna alla pagina iniziale</a>' : ''}
  </div>`;
  attivaScacchiera($('.scacchiera'));
  $('.rivincita').onclick = () => { cambia({ n: S.n + 1, m: [], r: null, d: null }); };
  $('.patta').onclick = () => cambia({ ...S, d: mio() });
  $('.accetta').onclick = () => cambia({ ...S, r: 'patta' });
  $('.arrendi').onclick = async () => { if (await conferma('Ti arrendi davvero?', 'Sì, mi arrendo') && !finita()) cambia({ ...S, r: mio() }); };
  let imbrogli = 0;
  const sug = $('.suggerisci'); if (sug) sug.onclick = () => diFulvio(FRASI.imbroglia[imbrogli++ % FRASI.imbroglia.length]);
  $('.muto').onclick = (e) => {
    if (ruolo === 'f' && !muto && !avvisatoMuto) { avvisatoMuto = true; return diFulvio(FRASI.muto[0]); }
    muto = !muto; if (muto) zitto();
    e.target.textContent = muto ? 'Riattiva voce' : 'Muto';
  };
  const inv = $('.invito button'); if (inv) inv.onclick = () => condividi(inv);
  const tele = $('.tele');
  if (tele) {
    const spara = (t) => { di(t); rete?.manda({ k: 'di', t }, true); };
    $('form', tele).onsubmit = (e) => { e.preventDefault(); const i = $('input', tele), t = i.value.trim(); if (t) { spara(t); i.value = ''; } };
    $('.pronte', tele).onclick = (e) => { const b = e.target.closest('button'); if (b) spara(b.textContent); };
  }
}

async function entra() {
  sblocca();
  partito = true;
  daQuando = Date.now();
  if (!prova) { try { const s = JSON.parse(localStorage.getItem(chiave)); if (s) { ultimaVista = `${s.n}:${s.m?.length}`; adotta(s, { muta: true }); } } catch { /* niente di salvato */ } }
  tavolo();
  disegna();
  // Una frase dentro il tocco: serve anche a sbloccare la voce su iPhone.
  sbloccaVoce();
  if (ruolo === 'a') $('.fumetto').textContent = 'Microfono acceso. Aspettiamo Fulvio.';
  // Prima le frasi più urgenti, poi il resto, senza bloccare il gioco.
  [...Object.values(AUDIO), ...VERSI].forEach((f) => carica(f).catch(() => {}));
  if (prova) return;
  const { collega } = await import('./rete.js?v=3');
  const ping = () => { if (!document.hidden) rete?.manda({ k: 'ciao', r: ruolo }); contorno(); };
  rete = await collega(codice, {
    stato: daRete,
    rete: (su, appena) => { inLinea = su; contorno(); if (appena) { rete?.manda({ k: 'ciao', r: ruolo, nuovo: 1 }, true); if (S.m.length || S.n > 1) setTimeout(() => rete?.salva(S), 1500); } },
    diretta: (m, soloNtfy) => {
      if (m.r === altro) { presenteFino = Date.now() + (soloNtfy ? 600000 : 25000); contorno(); if (m.nuovo) { rete.manda({ k: 'ciao', r: ruolo }, true); if (S.m.length || S.n > 1) rete.salva(S); } }
      const testo = typeof m.t === 'string' ? m.t.slice(0, 160) : '';
      if (testo && ((m.k === 'di' && ruolo === 'f') || (m.k === 'eco' && ruolo === 'a'))) di(testo);
      if (m.k === 'gemito' && ruolo === 'a' && !muto && VERSI[m.n]) verso(VERSI[m.n]);
    },
  }, window.SERVER_PROVA, window.NTFY_PROVA);
  setInterval(ping, 8000);
  document.addEventListener('visibilitychange', ping);
}

// ---------- Ingresso ----------
// Pagina iniziale e schermate di Fulvio restano neutre: nessun indizio sullo scherzo.
const PEZZI = `<div class="insegna">${pezzo('n', 'w')}${pezzo('k', 'b')}</div>`;
if (prova || codice) {
  app.innerHTML = `<div class="porta">${ruolo === 'a' ? PICCIONE : PEZZI}<h1>${ruolo === 'a' ? 'Scacco a Fulvio' : 'Scacchi'}</h1>
    <p>${ruolo === 'a' ? 'Il tavolo è pronto. Questa pagina è la tua: salvala per riprendere la partita e non girare questo link a Fulvio.' : prova ? 'Una partita contro il computer.' : 'Alessandro ti ha sfidato a una partita.'}${ruolo === 'f' ? ' Tieni l\'audio acceso per sentire le mosse.' : ''}</p>
    <div class="azioni"><button class="forte">${ruolo === 'a' ? 'Siediti al tavolo' : 'Gioca'}</button></div></div>`;
  $('button').onclick = entra;
} else {
  let ultima; try { ultima = localStorage.getItem('fulvio:mia'); } catch { /* memoria non disponibile */ }
  app.innerHTML = `<div class="porta">${PEZZI}<h1>Scacchi</h1>
    <p>Una partita online, uno contro uno. Crea il tavolo e manda il link a chi vuoi sfidare.</p>
    <div class="azioni">${ultima ? '<button class="forte riprendi">Riprendi la partita</button>' : ''}<button class="${ultima ? '' : 'forte '}crea">Crea la partita</button><button class="piatto assaggio">Prova contro il computer</button></div></div>`;
  $('.crea').onclick = () => {
    const c = [...crypto.getRandomValues(new Uint8Array(14))].map((x) => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
    try { localStorage.setItem('fulvio:mia', c); } catch { /* memoria non disponibile */ }
    location.hash = 'a=' + c;
  };
  if (ultima) $('.riprendi').onclick = () => { location.hash = 'a=' + ultima; };
  $('.assaggio').onclick = () => { location.hash = 'prova'; };
}
