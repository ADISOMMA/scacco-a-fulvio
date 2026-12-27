// Collega i due telefoni passando da quattro server MQTT pubblici e gratuiti insieme: ne basta uno.
// Tutto è cifrato con il codice della partita, che sta solo nel link.
import mqtt from './vendor/mqtt.js';

// I primi due usano la porta web normale (443), che passa anche dove le altre sono bloccate.
const SERVER = [
  ['wss://public.cloud.shiftr.io:443', { username: 'public', password: 'public' }],
  ['wss://mqtt.eclipseprojects.io:443/mqtt'],
  ['wss://broker.emqx.io:8084/mqtt'],
  ['wss://broker.hivemq.com:8884/mqtt'],
];
const enc = new TextEncoder(), dec = new TextDecoder();
const sha = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));

export async function collega(codice, { stato, diretta, rete }, server = SERVER) {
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

  const clienti = server.map(([url, accesso]) => {
    const c = mqtt.connect(url, { keepalive: 30, reconnectPeriod: 3000, connectTimeout: 10000, clean: true, ...accesso });
    c.on('connect', () => c.subscribe([base + '/s', base + '/d'], { qos: 1 }, (e) => { if (!e) rete(true, true); }));
    c.on('close', () => rete(clienti.some((x) => x.connected), false));
    c.on('error', () => {});
    c.on('message', async (topic, dati) => {
      let m;
      try { m = await apri(dec.decode(dati)); } catch { return; } // messaggio estraneo o rovinato
      if (topic.endsWith('/s')) return stato(m);
      if (visti.has(m.id)) return;
      visti.add(m.id);
      diretta(m);
    });
    return c;
  });

  return {
    // La partita resta salvata sul server: chi entra dopo la ritrova.
    async salva(s) { const p = await chiudi(s); clienti.forEach((c) => c.publish(base + '/s', p, { qos: 1, retain: true })); },
    async manda(m) {
      const id = Math.random().toString(36).slice(2);
      visti.add(id);
      const p = await chiudi({ ...m, id });
      clienti.forEach((c) => c.connected && c.publish(base + '/d', p));
    },
    fine() { clienti.forEach((c) => c.end(true)); },
  };
}
