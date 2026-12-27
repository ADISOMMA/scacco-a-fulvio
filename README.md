# Scacchi

Scacchi online uno contro uno. HTML, CSS e moduli JavaScript: nessuna build, nessun account.

- `rete.js`: collegamento tra i due telefoni.
- `app.js`: partita e schermate. `disegni.js`: grafica.

## Come si gioca

`audio/` contiene i suoni.

Chi organizza crea la partita e manda il link di invito. `#prova` è la partita contro il computer.

## Limiti

- Le mosse passano da server MQTT pubblici e gratuiti (shiftr.io, Eclipse, EMQX e HiveMQ), cifrate con il codice contenuto nel link. Non c'è garanzia di servizio; ogni telefono tiene una copia della partita.
- Chi ha un link gioca da quella parte: non c'è accesso con password.

## Pubblicazione

GitHub Pages: Settings > Pages > Deploy from a branch, ramo `main`, cartella `/ (root)`.

Librerie incluse in `vendor/`: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause), [MQTT.js](https://github.com/mqttjs/MQTT.js) (MIT), font Lilita One e Figtree (OFL).

Dopo ogni modifica aumenta il numero `?v=` in `index.html` e `app.js`, così i telefoni non tengono la versione vecchia.
