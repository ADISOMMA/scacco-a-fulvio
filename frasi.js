// Tutte le battute stanno qui: aggiungi, togli o cambia le righe come vuoi.
export const FRASI = {
  // Fulvio ha fatto una mossa normale
  mossa: [
    'Bravo Fulvio!',
    'Complimenti Fulvio!',
    'Che bella mossa, Fulvio!',
    'Si vede che ci sai fare, Fulvio!',
    'Fulvio, ma hai studiato di nascosto?',
    'Incredibile Fulvio, il pezzo si è mosso davvero!',
    'Fulvio, questa la insegnano a scuola. Alla voce: cosa non fare.',
    'Applausi per Fulvio!',
    'Mossa coraggiosa, Fulvio. Molto coraggiosa.',
    'Fulvio, il campione del pianerottolo!',
    'Eh, però, Fulvio! Eh, però!',
    'Fulvio, l\'hai fatto apposta o ti è scivolato il dito?',
    'Genio puro, Fulvio. Nessuno ha capito, ma genio puro.',
    'Fulvio, a Mosca stanno tremando!',
    'Bella, Fulvio! Adesso spiegacela.',
    'Fulvio, che eleganza! Che portamento! Che mossa inutile!',
    'Segnatevi questa data: Fulvio ha avuto un\'idea.',
    'Fulvio, non ti ferma più nessuno. Purtroppo.',
    'Ottimo Fulvio! Il piano B era peggio?',
    'Fulvio, hai la faccia di uno che sa quello che fa. Solo la faccia.',
    'Maestro Fulvio, un autografo!',
    'Fulvio, che strategia! Confondere tutti, te compreso.',
    'Perfetto Fulvio, continua così, che finiamo presto.',
    'Fulvio, sei un fenomeno! Meteorologico, ma un fenomeno.',
  ],
  // Fulvio ha mangiato un pezzo
  mangia: [
    'Gnam! Buon appetito, Fulvio!',
    'Fulvio, a tavola sei sempre il primo!',
    'Fulvio ha mangiato! E non è nemmeno ora di cena.',
    'Ladro! Fermate Fulvio!',
    'Fulvio, almeno mastica!',
    'Che fame, Fulvio! Vuoi anche il contorno?',
    'Colpaccio di Fulvio! Chi se l\'aspettava? Nessuno. Neanche lui.',
  ],
  // Fulvio dà scacco
  scacco: [
    'Scacco! Fulvio, ma allora fai sul serio!',
    'Scacco di Fulvio! Chiamate i giornali!',
    'Fulvio dà scacco! Qualcuno gli misuri la febbre!',
    'Scacco! Fulvio, l\'hai visto o te ne sei accorto adesso?',
  ],
  arrocco: ['Arrocco! Fulvio conosce anche le mosse difficili!', 'Fulvio si barrica in casa! Che coraggio!'],
  promozione: ['Fulvio, un pedone promosso! Almeno uno in famiglia ha fatto carriera!'],
  // Ha perso un pezzo
  subisce: [
    'Fulvio, quello era tuo? Era.',
    'Ops! Fulvio, ti manca qualcosa?',
    'Un minuto di silenzio per il pezzo di Fulvio.',
    'Fulvio, che generoso! Regali anche a dicembre inoltrato!',
    'Fulvio, tranquillo, tanto quello non lo usavi.',
    'Ahia, Fulvio! Questa si è sentita fino in cucina.',
  ],
  sottoScacco: [
    'Fulvio, scacco! Scappa! Scappa!',
    'Fulvio, il tuo re ti sta guardando malissimo.',
    'Scacco, Fulvio! Niente panico. Anzi, un pochino sì.',
  ],
  // Ci mette tanto a pensare: in ordine, dalla prima all'ultima
  pensa: [
    'Fulvio, attenzione che ti bruci il cervello!',
    'Fulvio, sento odore di bruciato. Sei tu che pensi?',
    'Fulvio, ci sei? Batti un colpo!',
    'Fulvio, il fumo che esce dalle orecchie è normale?',
    'Fulvio, nel frattempo ho messo su l\'acqua della pasta.',
    'Fulvio, la pasta è scotta.',
    'Fulvio, i pezzi stanno facendo la ragnatela.',
    'Fulvio, chiamo i pompieri o ce la fai da solo?',
  ],
  // Prova una mossa che non si può fare
  vietata: ['Fulvio, no. Non si può.', 'Fulvio, bella idea. Peccato per le regole.', 'Fulvio, questo gioco ha delle regole, eh!'],
  inizio: ['Signore e signori, è arrivato Fulvio! Tocca a te, campione.', 'Fulvio è alla scacchiera! Che Dio ce la mandi buona.'],
  vince: ['Scacco matto! Ha vinto Fulvio! Non ci credo! Rifacciamo, che questa non vale!'],
  perde: ['Scacco matto, Fulvio! Però eri vestito bene.', 'Matto! Fulvio, l\'importante è partecipare. Dicono.'],
  siArrende: ['Fulvio si arrende! La mossa migliore di tutta la partita.'],
  patta: ['Patta! Fulvio, non hai vinto, ma raccontala come vuoi.'],
  // Preme «Suggerisci mossa»: la prima volta sempre la prima frase, poi le altre in ordine
  imbroglia: [
    'Aaaah! Ti piace imbrogliare!',
    'Aaaah, Fulvio! Ancora? Ti piace proprio imbrogliare!',
    'Fulvio, il suggerimento è: vergognati!',
    'Fulvio, ti suggerisco una mossa: alzati e chiedi scusa.',
    'Attenzione! Fulvio sta imbrogliando! Lo diciamo a tutta la famiglia!',
  ],
  muto: ['Eh no, Fulvio! Troppo comodo. Premi ancora, se hai il coraggio.'],
};

// Pulsanti pronti che Alessandro può far partire sul telefono di Fulvio
export const TELECOMANDO = [
  'Fulvio, muoviti, che si fa notte!',
  'Fulvio, ti vedo sudare!',
  'Fulvio, sei sicuro sicuro sicuro?',
  'Fulvio, arrenditi, sei circondato!',
  'Fulvio, chiedi l\'aiuto da casa!',
];

// Secondi di attesa prima di ogni battuta «pensa»
export const ATTESE = [20, 45, 75, 110, 150, 200, 260, 330];

// Probabilità (da 0 a 1) di un gemito di fatica quando prende in mano un pezzo
export const GEMITI = 0.45;
