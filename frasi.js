// Ogni frase è legata alla sua registrazione in audio/. Una frase scritta qui senza file viene letta dalla voce del telefono.
const REGISTRATE = [
  'Bravo Fulvio!',
  'Complimenti Fulvio!',
  'Che bella mossa, Fulvio!',
  'Si vede che ci sai fare, Fulvietto!',
  'Fulvio, ma hai studiato di nascosto?',
  'Mossa coraggiosa, Fulvio. Molto coraggiosa.',
  'Fulvio, l\'hai fatto apposta o ti è scivolato il dito?',
  'Genio puro, Fulvio. Nessuno ha capito, ma genio puro.',
  'Bella, Fulvio! Adesso spiegacela.',
  'Fulvio, a Mosca stanno tremando!',
  'Fulvio, attenzione che ti bruci il cervello!',
  'Fulvio, sento odore di bruciato. Sei tu che stai pensando?',
  'Fulvio, ci sei? Batti un colpo!',
  'Fulvio, nel frattempo ho messo su l\'acqua della pasta.',
  'Fulvio, la pasta è scotta.',
  'Gnam! Buon appetito, Fulvio!',
  'Ladro! Fermate Fulvio!',
  'Scacco! Fulvio, ma allora fai sul serio!',
  'Fulvio, quello era tuo? Era.',
  'Un minuto di silenzio per il pezzo di Fulvio.',
  'Fulvio, scacco! Scappa! Scappa!',
  'Aaaah! Allora ti piace imbrogliare!',
  'Fulvio, il suggerimento è: vergognati!',
  'Eh no, Fulvio! Troppo comodo così.',
  'Fulvio, no. Non si fa!',
  'Scacco matto, Fulvio! Però eri vestito bene.',
  'Ha vinto Fulvio! Non ci credo! Questa non vale!',
  'Signori, Fulvio si arrende! La mossa migliore di tutta la partita.',
  'Patta! Fulvio, raccontala come vuoi.',
];
const file = (n) => `audio/${String(n).padStart(2, '0')}.mp3`;
export const AUDIO = Object.fromEntries(REGISTRATE.map((t, i) => [t, file(i + 1)]));
export const VERSI = [30, 31, 32, 33].map(file);
const dalla = (a, b = a) => REGISTRATE.slice(a - 1, b);

export const FRASI = {
  mossa: dalla(1, 10),      // Fulvio ha fatto una mossa
  pensa: dalla(11, 15),     // ci mette tanto, in ordine
  mangia: dalla(16, 17),    // ha mangiato un pezzo
  scacco: dalla(18),        // dà scacco
  subisce: dalla(19, 20),   // ha perso un pezzo
  sottoScacco: dalla(21),
  imbroglia: dalla(22, 23), // preme «Suggerisci mossa»
  muto: dalla(24),
  vietata: dalla(25),
  perde: dalla(26),
  vince: dalla(27),
  siArrende: dalla(28),
  patta: dalla(29),
};

// Pulsanti pronti di Alessandro
export const TELECOMANDO = [13, 11, 15, 10, 23].map((n) => REGISTRATE[n - 1]);

// Secondi di attesa prima di ogni battuta «pensa»
export const ATTESE = [20, 45, 80, 120, 180];

// Probabilità (da 0 a 1) di un verso di fatica quando prende in mano un pezzo
export const GEMITI = 0.45;
