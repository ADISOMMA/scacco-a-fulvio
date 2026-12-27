# Scacco a Fulvio

Scacchi online uno contro uno, con un piccione telecronista che prende in giro Fulvio ad alta voce.
HTML, CSS e moduli JavaScript: nessuna build, nessun account.

- `frasi.js`: tutte le battute, i tempi di attesa e la frequenza dei gemiti. Si cambia solo questo per aggiornare le prese in giro.
- `voce.js`: voce italiana del telefono e gemiti generati al volo.
- `rete.js`: collegamento tra i due telefoni.
- `app.js`: partita e schermate. `disegni.js`: pezzi e piccione.

## Come si gioca

Alessandro crea la partita e manda il link di invito a Fulvio. `#a=` è il link di Alessandro, `#f=` quello di Fulvio, `#prova` la partita di assaggio contro il computer.

## Limiti

- Le mosse passano da due server MQTT pubblici e gratuiti (EMQX e HiveMQ), cifrate con il codice contenuto nel link. Non c'è garanzia di servizio; ogni telefono tiene una copia della partita.
- Chi ha un link gioca da quella parte: non c'è accesso con password.

## Pubblicazione

GitHub Pages: Settings > Pages > Deploy from a branch, ramo `main`, cartella `/ (root)`.

Librerie incluse in `vendor/`: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause), [MQTT.js](https://github.com/mqttjs/MQTT.js) (MIT), font Lilita One e Figtree (OFL).
