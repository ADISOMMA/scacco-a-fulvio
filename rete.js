// Collega i due telefoni passando insieme da due server MQTT pubblici e da ntfy.sh: ne basta uno.
// ntfy usa la porta web normale, quindi passa anche dove le altre sono bloccate, ma ha un tetto di messaggi al giorno:
// lì viaggiano solo le cose importanti, non i segnali periodici.
// Tutto è cifrato con il codice della partita, che sta solo nel link.
import mqtt from './vendor/mqtt.js';

const SERVER = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const NTFY = 'https://ntfy.sh';
const enc = new TextEncoder(), dec = new TextDecoder();
const sha = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));

export async function collega(codice, { stato, diretta, rete }, server = SERVER, ntfy = NTFY) {
  const key = await crypto.subtle.importKey('raw', await sha('chiave:' + codice), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const base = 'scacco-a-fulvio/' + [...(await sha('stanza:' + codice)).slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const visti = new Set();

  async function chiudi(obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
    return btoa(String.fromCharCode(...iv, ...c));
  }
  async function apri(testo) {
    const b = Uint8Array.from(atob(testo), (x) => x.charCodeAt(0));
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
  }

  const ricevi = (m) => { if (!visti.has(m.id)) { visti.add(m.id); diretta(m, !clienti.some((c) => c.connected)); } };
  const collegato = () => clienti.some((c) => c.connected) || ws?.readyState === 1;

  // --- ntfy ---
  const stanza = `${ntfy}/${base.replace('/', '-')}`;
  let ws, ultimo = 'all', apertura = 0, chiuso = false;
  function ascolta() {
    if (chiuso) return;
    ws = new WebSocket(`${stanza.replace(/^http/, 'ws')}/ws?since=${ultimo}`);
    ws.onmessage = async (e) => {
      const j = JSON.parse(e.data);
      if (j.event === 'open') { apertura ||= j.time; return rete(true, true); }
      if (j.event !== 'message') return;
      ultimo = j.id;
      let m;
      try { m = await apri(j.message); } catch { return; }
      if (m.s) stato(m.s, false);
      else if (m.d && j.time >= apertura) ricevi(m.d); // le battute vecchie in archivio non si ripetono
    };
    ws.onclose = () => { rete(collegato(), false); setTimeout(ascolta, 4000); };
  }
  const posta = async (obj) => {
    const body = await chiudi(obj);
    if (body.length >= 4000) return; // oltre questo limite ntfy lo trasforma in allegato
    // Alcune reti rifiutano il POST: in quel caso si passa dall'indirizzo. Un ultimo tentativo dopo qualche secondo.
    const vie = [
      () => fetch(stanza, { method: 'POST', body }),
      () => fetch(`${stanza}/publish?message=${encodeURIComponent(body)}`, { cache: 'no-store' }),
    ];
    for (const [via, attesa] of [[0, 0], [1, 0], [1, 5000]]) {
      if (attesa) await new Promise((ok) => setTimeout(ok, attesa));
      try { if ((await vie[via]()).ok) return; } catch { /* prova la via successiva */ }
    }
  };

  const clienti = server.map((url) => {
    const c = mqtt.connect(url, { keepalive: 30, reconnectPeriod: 3000, connectTimeout: 10000, clean: true });
    c.on('connect', () => c.subscribe([base + '/s', base + '/d'], { qos: 1 }, (e) => { if (!e) rete(true, true); }));
    c.on('close', () => rete(collegato(), false));
    c.on('error', () => {});
    c.on('message', async (topic, dati) => {
      let m;
      try { m = await apri(dec.decode(dati)); } catch { return; } // messaggio estraneo o rovinato
      if (topic.endsWith('/s')) stato(m, true); else ricevi(m);
    });
    return c;
  });

  ascolta();

  return {
    // La partita resta salvata sui server: chi entra dopo la ritrova. «ampio» = anche su ntfy.
    async salva(s, ampio = true) {
      if (ampio) posta({ s });
      const p = await chiudi(s);
      clienti.forEach((c) => c.publish(base + '/s', p, { qos: 1, retain: true }));
    },
    async manda(m, ampio = false) {
      const d = { ...m, id: Math.random().toString(36).slice(2) };
      visti.add(d.id);
      if (ampio) posta({ d });
      const p = await chiudi(d);
      clienti.forEach((c) => c.connected && c.publish(base + '/d', p));
    },
    fine() { chiuso = true; ws?.close(); clienti.forEach((c) => c.end(true)); },
  };
}
