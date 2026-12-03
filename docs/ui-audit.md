# Verifica UI — 3 dicembre 2026

Contratto: [AntiSlopUI](https://github.com/Vanszs/AntiSlopUI), skill antislop-design 3.0.0. Ambito: pannello autenticato, accesso, anteprima e copia manifest. Database locale di prova; nessun deploy sullo Zima o sul tunnel dell’utente.

OVERRIDE: palette di dominio → accento #c8ee8c [brand: app/static/style.css preesistente]

NO-PROOF: user supplied none. Nessun testimonial o dato promozionale aggiunto. I conteggi provengono dallo stato del servizio. EXT Catalog è il nome già presente nel repository. Bricolage Grotesque è il display face per questo pannello software; Segoe UI è il corpo. Font locale, nessuna richiesta font a terzi.

## Audit prima della consegna

| Voce del contratto | Esito | Evidenza |
|---|---|---|
| Nessun viola/indaco non autorizzato | PASS | Token `:root` in `app/static/style.css`; override sopra |
| Nessun testo gradiente; massimo un gradiente | PASS | Nessun gradiente nel CSS |
| Display distinto, massimo 3 pesi, scala modulare | PASS | Bricolage 500, corpo 400/500; titoli 20/25/31px |
| Contrasto testo 4.5:1 e UI 3:1 | PASS | Calcolo sRGB riportato sotto |
| Larghezze e spaziature diverse; elemento a tutta larghezza | PASS | Topbar a tutta larghezza, sidebar 240px, settings 1120px, installazione 2:1, paragrafi 65ch |
| Nessuna griglia identica a tre colonne; gerarchia | PASS | Un solo editor attivo; lista cataloghi e sezioni funzionali |
| Scala raggi | PASS | Controlli 6px, pannelli 8px, dialog 12px |
| Nessuno scale hover, vetro o icona emoji | PASS | Feedback colore 150ms; maniglia SVG, frecce testuali etichettate |
| Copy specifico, nessun hype/lorem/TODO | PASS | Comandi Salva modifiche, Copia URL manifest, Aggiorna adesso |
| Metriche reali e assenza di prove inventate | PASS | `poll`, `renderStatus`, `renderCatalogNav`; NO-PROOF sopra |
| Contenuti campione etichettati | N-A | Il prodotto non contiene dati dimostrativi; i dati usati nelle prove restano nel database temporaneo |
| P0: landmark semantici e lingua | PASS | Un main/header/nav/footer in `index.html`, `lang="it"`, skip link |
| P0: controlli reali | PASS | Button, anchor, input e select nativi in HTML e template JS |
| P0: overlay con focus e Escape | PASS | Dialog nativo `showModal`; chiusura Escape verificata nel browser |
| P0: pattern ARIA degli input custom | N-A | Nessun combobox custom; select nativi |
| P0: nomi dei controlli solo icona | PASS | `renderOrdering` assegna aria-label a trascinamento, spostamento e rimozione |
| P0: nessun segreto statico o HTML non sanitizzato | PASS | Nessuna credenziale inclusa negli asset. `esc` per stringhe dinamiche; numeri/enum convalidati dal server. Credenziale amministratore solo in memoria dopo accesso; token manifest personale ricevuto dal server autenticato, come richiesto dal prodotto |
| P0: recupero dati coerente con lo stack | PASS | JS senza framework: `api`, caricamento autenticato e polling; nessuna catena di effect React |
| HIGH: alt immagini | PASS | Template anteprima con alt della locandina; SVG decorativo aria-hidden |
| HIGH: focus visibile | PASS | `:focus-visible` con contorno 2px e offset 3px; controlli tastiera e dialog verificati |
| HIGH: etichette dei campi | PASS | Label associate/annidate; aria-label per direzioni e ID TMDB |
| HIGH: validazione visibile | PASS | `validateInput`, aria-invalid, aria-describedby, errori inline; nome vuoto bloccato e focalizzato nel browser |
| HIGH: stato non espresso solo dal colore | PASS | Testi Modifiche non salvate, errori, conferma copia; aria-current nella navigazione |
| Motion e reduced-motion | PASS | Transizioni colore 150ms, nessuna animazione spaziale; media query disattiva transizioni e animazioni |
| Contrasto trasversale C7 | PASS | Tabella sotto; nessun testo attenuato tramite opacity salvo controlli disabilitati |
| Conteggio tell per elemento | PASS | Zero P0/HIGH rilevati; audit automatico HTML/CSS: 0 violazioni su 2 file, integrato da lettura manuale JS e prove UI |
| Logo sostituibile | PASS | Vocabolario e struttura specifici per EXT, cataloghi Stremio, sezioni e nome release; nessuna landing generica |

## Contrasto

Rapporto calcolato con luminanza relativa sRGB, usando la superficie più chiara `#292d2e` tra le superfici scure del pannello:

| Elemento | Colore | Rapporto |
|---|---|---|
| Testo | #e5e8e5 | 11.27:1 |
| Testo secondario | #aeb8b7 | 6.85:1 |
| Accento/focus | #c8ee8c | 10.65:1 |
| Errore | #ffb4a9 | 8.19:1 |
| Avviso | #edcb90 | 8.98:1 |
| Bordi dei controlli | #717b7d | 3.20:1 |

Il testo dei pulsanti primari è #20281a su #c8ee8c (contrasto superiore a 10.65:1). I bordi #454c4e separano superfici e non identificano i campi interattivi, che usano #717b7d.

## Prove funzionali

- 29 test Python: filtri, sezioni EXT, migrazione, provider simulati, ordinamento, cache, API, autenticazione e manifest.
- 8 test Node in `tests/test_clipboard.cjs`: dominio HTTPS pubblico, origine corrente, sottopercorso, Clipboard API, fallback HTTP, rifiuto permesso, copia fallita e pulizia/focus.
- Controllo sintattico dei due file JavaScript.
- Browser integrato Chromium: le quattro sezioni a 375/768/1024/1440px, nessun overflow orizzontale in tutte le 16 combinazioni; font locale caricato; nessun errore console osservato.
- Modifiche indipendenti tra cataloghi, salvataggio e ricarica, validazione nome vuoto, preset e frecce di ordinamento, anteprima vuota e chiusura Escape.
- Manifest basato sulla configurazione salvata: una modifica in bozza all’URL pubblico non cambia il link copiato.
- **Appunti Windows reali, Microsoft Edge**: clic sul pulsante da localhost sicuro e da IP LAN HTTP; confronto esatto con `Get-Clipboard`. Entrambe le prove copiano il manifest HTTPS configurato. Prima della seconda prova è stato impostato un testo sentinella diverso, evitando un falso positivo dalla prova precedente.
- Nessuna verifica del dominio Cloudflare dell’utente o di Safari/Firefox: richiedono ambienti non disponibili in questa sessione. Localhost prova il percorso secure-context della Clipboard API, non una connessione TLS al tunnel remoto.

L’audit automatico copre HTML/CSS, non prova da solo accessibilità, sicurezza o correttezza JavaScript. Le verifiche manuali sopra completano il controllo senza dichiarare una certificazione WCAG.
