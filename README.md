# EXT Catalog per Stremio

Addon self-hosted che crea cataloghi di **film e serie TV** dalle release trovate su **ext.to**, con metadati e locandine TMDB e identificazione IMDb.

**Versione 1.1.0** · Python senza dipendenze esterne · Docker Compose · Pannello in italiano

Pannello scuro con un catalogo alla volta, filtri sempre visibili e sezioni separate per connessioni, associazioni e installazione.

## Funzionalità

- Cataloghi personalizzabili per film e serie TV.
- Ricerca torrent con keyword obbligatorie, alternative ed escluse.
- Sezione di ricerca EXT indipendente per ogni catalogo: **MOVIES**, **TV** o **ALL**.
- Risoluzioni selezionabili: 4K/2160p, 1080p e 720p; filtro seeders.
- Un solo risultato per titolo IMDb, anche quando esistono più release.
- Dieci criteri di ordinamento trascinabili, con direzione crescente o decrescente.
- Anteprima dell’ordine prima del salvataggio e comandi accessibili anche da telefono.
- Aggiornamenti periodici, archivio locale e associazione manuale dei titoli ambigui a TMDB.
- Ricerca diretta EXT tramite FlareSolverr oppure endpoint Torznab del singolo indexer EXT.

L’addon fornisce **cataloghi**, non stream: per la riproduzione usa gli altri addon installati in Stremio. Non scarica torrent e non risolve magnet.

## Esempio: film 2026 in italiano

| Impostazione | Valore |
|---|---|
| Nome | CATALOGO FILM 2026 |
| Tipo di catalogo Stremio | Film |
| Sezione EXT | MOVIES |
| Ricerca | `2026 ITA` |
| Deve contenere tutte queste parole | `2026, ITA` |
| Risoluzioni | 2160p e 1080p |
| Primo criterio | Data pubblicazione release, più recenti prima |

Ogni film compare quando esiste almeno una release compatibile. Con l’ordine predefinito, una nuova release **ITA** 1080p o 2160p lo fa risalire; una release ENG non compatibile non cambia la sua posizione.

Le keyword non distinguono maiuscole, accenti o separatori come punti e underscore, ma rispettano i confini delle parole: `ITA` non corrisponde a `DIGITAL`. La query inviata alla sorgente restringe già i risultati: tienila abbastanza ampia, soprattutto se usi keyword alternative.

## Filtri per ogni catalogo

In **Cataloghi**, scegli un catalogo dall’elenco a sinistra (dal selettore su telefono). Le sezioni **Dove cercare** e **Parole nel nome della release** sono sempre visibili:

- **MOVIES — Film** cerca nella sezione film di EXT.
- **TV — Serie** cerca nella sezione serie TV di EXT; «serie» e «TV» indicano la stessa sezione.
- **ALL — Tutte le sezioni** cerca senza limitare la sezione EXT. Restano attivi il tipo di catalogo Stremio, le parole nel nome, le risoluzioni e il numero minimo di seeders. Musica, giochi, app e libri non vengono trasformati in film o serie.

La sezione di ricerca è distinta dal **tipo di catalogo Stremio** (Film o Serie TV). Scegli un tipo compatibile: cercare soltanto in TV per un catalogo Film non produce risultati. Con la sorgente Torznab il selettore EXT è disabilitato: si continua a usare la categoria del tipo Stremio.

I tre campi delle parole verificano il **nome completo della release**, compresi lingua, formato e gruppo:

- **Deve contenere tutte queste parole**: devono essere presenti tutte, ad esempio `ITA, 2026`.
- **Deve contenere almeno una di queste parole**: basta una delle alternative, ad esempio `WEB-DL, BluRay`.
- **Non deve contenere queste parole**: esclude la release se ne trova almeno una, ad esempio `CAM, TS`.

Separa parole o frasi con virgole; un campo vuoto non aggiunge vincoli. Ad esempio `Film.2026.iTA.1080p.WEB.DL-MIRCrew` soddisfa `ITA, 2026` e l'alternativa `WEB-DL`. I filtri vengono applicati prima di associare il titolo a TMDB e unire le release dello stesso film o serie.

Dopo una modifica, premi **Salva modifiche** e attendi la scansione oppure premi **Aggiorna adesso**. Cambiare sezione o parole ricostruisce quel catalogo. Le configurazioni precedenti mantengono automaticamente MOVIES per i film e TV per le serie, conservando lo storico. Cambiare soltanto questi filtri non richiede la reinstallazione dell'addon in Stremio.

## Pannello e manifest HTTPS

- **Cataloghi**: modifica un catalogo alla volta; ordinamento e altre opzioni si aprono quando servono. Le modifiche restano in bozza passando da un catalogo all’altro.
- **Connessioni**: sorgente EXT/Torznab, TMDB, frequenza e URL pubblico.
- **Associazioni**: aggiungi o rimuovi collegamenti TMDB nella bozza, poi premi **Salva modifiche**.
- **Stremio**: copia il manifest oppure aprilo nell’app. Il link riflette l’ultima configurazione salvata.

Con un tunnel Cloudflare, inserisci l’indirizzo completo, per esempio `https://catalogo.tuodominio.it`, in **Connessioni → URL pubblico dell’addon**, quindi salva. Il manifest usa quel dominio HTTPS anche se amministri il pannello dall’IP locale dello Zima. Se il campo è vuoto usa l’origine della pagina aperta nel browser. Il tunnel deve inoltrare le richieste all’addon; qui non viene configurato automaticamente.

**Copia URL manifest** usa la Clipboard API nei contesti sicuri e una selezione temporanea per HTTP in LAN. Conferma la copia soltanto quando il browser la accetta. Se entrambe le modalità sono bloccate, seleziona il link visibile e propone la copia manuale con Ctrl+C/⌘C. Verificata anche la corrispondenza esatta negli appunti di Windows con Edge, su localhost sicuro e su IP LAN HTTP. Il tunnel effettivo va verificato dopo il deploy.

## Installazione Docker

Servono Docker con Compose, Python 3.12+ per il setup e una **TMDB API key** oppure un **Read Access Token**.

```sh
git clone https://github.com/niknitro89/cataloghiext.git
cd cataloghiext
python3 setup.py
mkdir -p -m 700 .docker
DOCKER_CONFIG="$PWD/.docker" docker compose --profile direct up -d --build
```

Questa modalità avvia anche FlareSolverr sulla rete Docker interna. Se Docker richiede privilegi amministrativi, anteponi `sudo` e passa la variabile con `sudo env DOCKER_CONFIG="$PWD/.docker" docker compose …`.

1. Apri `http://<IP_DEL_SERVER>:7010`, sostituendo il segnaposto con l’indirizzo del server.
2. Accedi usando `ADMIN_PASSWORD`, generata nel file `.env` da `setup.py`. Una password personalizzata deve avere **almeno 16 caratteri**.
3. In **Connessioni**, inserisci la chiave TMDB. Per la modalità diretta, il solver è `http://flaresolverr:8191/v1`.
4. Configura i cataloghi, salva e attendi la prima scansione.
5. Per Stremio Web imposta un URL HTTPS raggiungibile, ad esempio tramite un reverse proxy o Cloudflared. Usa **Apri in Stremio** oppure **Copia URL manifest**.

La porta esterna predefinita è **7010**, modificabile con `ADDON_PORT` in `.env`. Non viene pubblicata la porta FlareSolverr.

### ZimaOS con FlareSolverr già presente

Se esiste già un container chiamato `extto-flaresolverr`, il setup può rilevarne la rete e riutilizzarlo:

```sh
sudo python3 setup.py --zima
sudo mkdir -p -m 700 "$PWD/.docker"
sudo env DOCKER_CONFIG="$PWD/.docker" docker compose -f compose.yaml -f compose.zima.yaml up -d --build
```

In alternativa: `sh install-zima.sh`. Il setup non sovrascrive un `.env` esistente. Con un nome diverso del container, configura manualmente `SOLVER_URL` ed `EXT_NETWORK`.

`DOCKER_CONFIG` evita l’errore `mkdir /root/.docker: read-only file system`, possibile su ZimaOS. Questa installazione costruisce un’immagine locale ed è gestita dalla CLI. Per la gestione dalla dashboard usa la modalità seguente.

### ZimaOS: compatibilità con «Gestisci»

Su ZimaOS 1.8.0, il salvataggio da **Gestisci** può tentare il download dell’immagine anche quando è già presente localmente e ha `pull_policy: never`. Con `ext-catalog:1.1.0`, non pubblicata in un registry, il task fallisce con `pull access denied` e la dashboard mostra **«La configurazione modificata non è stata applicata»**. In questo caso l’errore avviene prima di avviare l’addon e non dipende dalla lunghezza della password.

[compose.zima-native.yaml](compose.zima-native.yaml) è una configurazione **autonoma**, compatibile con quel salvataggio: usa l’immagine ufficiale `python:3.13-slim`, monta `app/` in sola lettura ed esegue l’addon come utente `1000:1000`. Mantiene il volume dati separato e riutilizza FlareSolverr. Non richiede una build locale. Puoi fissare il digest dell’immagine Python nel tuo Compose, mantenendo il riferimento al registry ufficiale.

Per preparare il file da importare, esegui `sudo python3 setup.py --zima` se non hai già un `.env`, quindi verifica `ADMIN_PASSWORD`, `SOLVER_URL` ed `EXT_NETWORK`. Il percorso sorgente deve indicare la cartella `app/` realmente presente sullo Zima. Se il volume esistente ha un nome diverso, imposta `EXT_DATA_VOLUME` in `.env`.

**Solo per una nuova installazione senza volume dati**, inizializzalo una volta:

```sh
sudo mkdir -p -m 700 "$PWD/.docker"
sudo env DOCKER_CONFIG="$PWD/.docker" docker volume create ext-catalog_ext-catalog-data
sudo env DOCKER_CONFIG="$PWD/.docker" docker run --rm --network none --user 0:0 --mount type=volume,src=ext-catalog_ext-catalog-data,dst=/data python:3.13-slim python -c "import os; os.chown('/data', 1000, 1000)"
```

Esporta poi la configurazione con i valori risolti, dalla cartella del repository sullo Zima:

```sh
sudo sh -c 'umask 077; APP_SOURCE_DIR="$PWD/app" DOCKER_CONFIG="$PWD/.docker" docker compose -f compose.zima-native.yaml config > compose.zima-import.yaml'
```

Il file generato contiene la password e le eventuali chiavi: è escluso da Git e va conservato localmente. Importalo come app personalizzata in ZimaOS per una nuova installazione.

#### ZimaOS: container in riavvio per permessi su `/data`

La dashboard può trasformare il volume dati dichiarato nel Compose in un **bind mount** sotto `/var/lib/casaos/apps/...`. La directory viene talvolta creata come `root`, mentre EXT Catalog gira come `1000:1000`. In questo caso il container entra in riavvio continuo e i log mostrano:

```text
sqlite3.OperationalError: unable to open database file
```

Controlla prima il tipo e il percorso del mount:

```sh
sudo docker inspect ext-catalog --format '{{json .Mounts}}'
```

Se il mount destinato a `/data` ha `"Type":"bind"`, usa il suo valore `Source` nei comandi seguenti. Per esempio, con il percorso predefinito della dashboard:

```sh
sudo docker stop ext-catalog
sudo chown -R 1000:1000 /var/lib/casaos/apps/ext-catalog/ext-catalog-data
sudo chmod 700 /var/lib/casaos/apps/ext-catalog/ext-catalog-data
sudo docker start ext-catalog
```

Verifica infine che lo stato sia `healthy` e che l'endpoint risponda:

```sh
sudo docker ps -a --filter name=ext-catalog
curl http://127.0.0.1:7010/health
```

Il cambio di proprietario non elimina il database. Non usare il percorso di esempio se `docker inspect` mostra un `Source` diverso.

**Se EXT Catalog è già presente nella dashboard**, modifica il Compose dell’app esistente: conserva password, volume dati, reti, porta e metadati personalizzati, adottando i campi del modello nativo. Non importare una seconda app con lo stesso nome/container. Per un’installazione CLI già attiva, occorre pianificare il passaggio alla gestione nativa prima di importare, evitando conflitti di container e porta. Conserva un backup del Compose e del volume dati.

Per cambiare password: **Gestisci → variabili ambiente → `ADMIN_PASSWORD` → Salva**, usando almeno 16 caratteri. Attendi il completamento del task, poi accedi all’addon con la nuova password. Un `.env` modificato dopo l’importazione non cambia automaticamente la configurazione salvata nella dashboard.

In questa modalità gli aggiornamenti del codice richiedono l’aggiornamento della cartella montata e un riavvio dell’addon. Il comando «Aggiorna» dell’immagine riguarda Python, non scarica il codice da questo repository. Non sostituire il Compose gestito da ZimaOS con quello generico per la build locale.

Dopo aver integrato le modifiche in `main`, dalla cartella del repository effettivamente montata sullo Zima:

```sh
git pull --ff-only
sudo docker restart ext-catalog
```

Ricarica il pannello nel browser. Questa procedura vale per l'installazione nativa con `app/` montata; l'installazione con immagine locale richiede invece `up -d --build` con gli stessi file Compose usati all'installazione.

### Prowlarr / Torznab

Nel pannello seleziona la modalità Torznab e inserisci l’URL e la API key del **solo indexer EXT**, ad esempio `http://prowlarr:9696/ID/api`. Il server deve poter raggiungere quell’indirizzo.

Date e paginazione devono essere corrette nel feed. Un proxy che sostituisce date non interpretate con l’ora attuale, oppure ignora l’offset, non permette di ricostruire la cronologia. Le pagine ripetute vengono segnalate come copertura incompleta.

## Ordinamento per priorità

Trascina il simbolo **⠿** oppure usa le frecce ↑ ↓. Il primo criterio decide l’ordine; i successivi risolvono i pari merito. **Non è una somma di punteggi.**

| Criterio | Significato |
|---|---|
| Data pubblicazione release | Ultima release compatibile trovata per il titolo |
| Data uscita | Data TMDB; per le serie, prima messa in onda |
| Valutazione utenti TMDB | Media dei voti degli utenti, da 0 a 10 |
| Numero di voti | Quantità di valutazioni su TMDB |
| Numero di recensioni | Recensioni scritte su TMDB nella lingua configurata |
| Popolarità TMDB | Indicatore di interesse, distinto dal voto medio |
| Qualità video | Migliore risoluzione tra le release compatibili |
| Seeders | Massimo rilevato tra le release compatibili |
| Numero di release | Release compatibili presenti nell’archivio locale |
| Titolo alfabetico | Titolo del film o della serie |

Esempio: **Qualità → Data release → Voto** mostra prima i titoli 4K, li ordina per release e usa il voto in caso di ulteriore parità. I preset offrono sequenze iniziali modificabili.

La soglia minima di voti rende la valutazione non disponibile per i titoli con pochi voti, senza escluderli. I dati mancanti vanno sempre in fondo per quel criterio, anche in ordine crescente. La valutazione TMDB è già un voto degli utenti; il numero di recensioni scritte non misura quanto siano positive.

**Anteprima ordine** usa le priorità in bozza sui titoli già raccolti. Non salva e non simula nuovi filtri di ricerca. **Salva modifiche** applica l’ordine prima della paginazione Stremio, senza cancellare l’archivio quando cambi soltanto priorità o soglia voti. Stremio può mantenere temporaneamente una propria cache.

Non serve reinstallare l’addon per cambiare l’ordine. Reinstallalo dopo l’aggiunta o rimozione di cataloghi per aggiornare il manifest nel client.

## Dati, aggiornamenti e limiti

- Configurazione, chiavi, cache e storico sono nel volume `ext-catalog_ext-catalog-data`, in SQLite. **Non usare `docker compose down -v`** se vuoi conservarli.
- `.env` contiene la password amministratore. Le chiavi non compaiono nel manifest. Il link Stremio contiene un token privato di lettura: chi lo possiede può leggere i cataloghi.
- Le scansioni sono paginate fino alla fine dichiarata o al limite configurabile; non è garantita la raccolta di tutti i torrent del sito. Il pannello segnala pagine ripetute, limiti ed errori.
- EXT può esporre soltanto il giorno di pubblicazione: a parità di data viene preservato l’ordine della sorgente, senza inventare un orario.
- Lo storico conserva le release uscite dalla finestra di scansione; esistenza e seeders di quelle release non sono verificati continuamente.
- Cambiare i filtri invalida e ricostruisce il catalogo. Un errore della sorgente con configurazione invariata conserva l’ultimo risultato valido.
- Voti, popolarità e dettagli TMDB hanno cache di 24 ore, rinnovata durante le scansioni. Le recensioni sono richieste soltanto se il relativo criterio è attivo.
- I titoli ambigui possono essere associati manualmente a un ID TMDB. Le locandine provengono da TMDB, mentre gli ID pubblicati per Stremio sono IMDb.
- La modalità diretta dipende dall’HTML EXT e dalla possibilità di aprirlo tramite FlareSolverr; un challenge Cloudflare può comunque impedire la ricerca.
- `/health` verifica il processo dell’addon, non la disponibilità di EXT o TMDB. Controlla lo stato delle sorgenti nel pannello.

Per un’installazione Compose autonoma, nella cartella del repository:

```sh
git pull --ff-only
DOCKER_CONFIG="$PWD/.docker" docker compose --profile direct up -d --build
DOCKER_CONFIG="$PWD/.docker" docker compose logs --tail 100 ext-catalog
```

Se riutilizzi FlareSolverr, usa invece i due file `-f compose.yaml -f compose.zima.yaml`. Per un backup coerente, arresta temporaneamente l’addon, copia il volume dati e riavvialo.

## Riavvio e recupero automatico

L'immagine Docker avvia `resilience.py`. Addon e FlareSolverr nel Compose usano `restart: always`: ripartono dopo l'uscita del processo e all'avvio di Docker. Se fermi manualmente un container, rimane fermo fino all'avvio manuale o al successivo riavvio di Docker.

Dopo un aggiornamento fallito, l'addon riprova dopo 60, 120, 240 e poi al massimo 300 secondi; dopo il successo torna all'intervallo scelto nel pannello. A configurazione invariata conserva l'ultimo catalogo valido durante gli errori di rete.

Un controllo interno parte dopo 90 secondi e verifica ogni 30 secondi la risposta HTTP locale e che il thread di aggiornamento sia vivo. Dopo tre controlli consecutivi falliti termina il processo, permettendo a Docker di riavviarlo. La sola assenza di Internet non provoca riavvii continui. Il controllo non rileva ogni possibile blocco di un thread ancora vivo; le richieste alle sorgenti hanno timeout.

Docker deve essere abilitato all'avvio del sistema. Per riaccendere fisicamente il server dopo un blackout, configura anche **Restore on AC Power Loss → Power On** nel BIOS/UEFI, se disponibile. Non è una funzione dell'addon.

Per app gestite dalla dashboard, dati persistenti, rete FlareSolverr e tunnel, consulta [le note ZimaOS](docs/zimaos.md). Le impostazioni di servizi esterni già esistenti non vengono modificate dal Compose di questa repository.

## Sviluppo e test

Runtime Python 3.12+, senza librerie Python esterne. Interfaccia HTML/CSS/JavaScript senza build frontend.

```sh
python3 -m unittest discover -s tests -v
node --check app/static/app.js
node --check app/static/clipboard.js
node --test tests/test_clipboard.cjs
```

La suite comprende test per filtri, selezione delle sezioni EXT, richieste dirette e tramite solver, date, deduplicazione, priorità, dati mancanti, cache, migrazione delle configurazioni, autenticazione, manifest e paginazione. Le chiamate EXT/TMDB nei test sono simulate. Il drag and drop, l’anteprima, il salvataggio e il layout mobile sono stati verificati anche nel browser durante lo sviluppo.

Il redesign segue [AntiSlopUI](https://github.com/Vanszs/AntiSlopUI). Vedi [audit e verifiche UI](docs/ui-audit.md). Il font Bricolage Grotesque è servito localmente, con [licenza OFL](app/static/FONT-LICENSE.txt).

## Riferimenti e attribuzione

- [Protocollo addon Stremio](https://github.com/Stremio/stremio-addon-sdk/blob/master/docs/protocol.md)
- [Specifica Torznab](https://torznab.github.io/spec-1.3-draft/torznab/Specification-v1.3.html)
- [API TMDB](https://developer.themoviedb.org/docs/getting-started)
- [FlareSolverr](https://github.com/FlareSolverr/FlareSolverr)

This product uses the TMDB API but is not endorsed or certified by TMDB.
