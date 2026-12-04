# App gestita da ZimaOS

Il Compose principale serve per un'installazione autonoma. Per un'app già registrata in dashboard, modifica la configurazione tramite il gestore ZimaOS: avviare un secondo Compose può creare conflitti con il container e la porta esistenti.

## Dati e password

Mantieni il database fuori dalla cartella interna `/var/lib/casaos/apps`: il salvataggio delle impostazioni da dashboard può ricreare quella struttura. Nell'installazione gestita si usa il bind `/DATA/AppData/ext-catalog/data:/data`, con directory e file scrivibili dall'utente del container (UID/GID `1000:1000`). I sorgenti possono essere montati in sola lettura da `/DATA/AppData/ext-catalog/app` su `/app`.

Prima di spostare un database SQLite, ferma l'addon e salva una copia della directory dati completa, inclusi eventuali file WAL. Copia i dati nella destinazione prima di cambiare il mount; una directory vuota avvia una nuova configurazione. Non rimuovere i dati originali finché non hai verificato cataloghi, password e manifest.

`ADMIN_PASSWORD` deve avere almeno 16 caratteri. Dopo averla cambiata in dashboard, verifica il riavvio e l'accesso con la nuova password. Non salvare `.env`, backup del Compose con credenziali, chiavi o token del manifest nella repository.

## Rete e avvio

Se usi `http://extto-flaresolverr:8191/v1`, addon e FlareSolverr devono condividere una rete Docker. Per l'installazione autonoma usa `compose.zima.yaml` e `setup.py --zima`; nell'app gestita conserva la rete esterna anche dopo aver salvato le impostazioni dalla dashboard. Non serve pubblicare la porta 8191 su Internet.

Imposta `restart: always` sull'addon, sul FlareSolverr riutilizzato e sul container del tunnel Cloudflare. Docker deve essere abilitato all'avvio. Il tunnel deve inoltrare al servizio corretto, mentre nel pannello dell'addon va salvato l'URL pubblico HTTPS.

Le nuove immagini costruite dalla repository avviano `python resilience.py`. Se monti i sorgenti su un'immagine Python ufficiale, imposta la directory di lavoro `/app` e il comando `python resilience.py`. Un comando esplicito `python server.py` non attiva il recupero aggiuntivo.

Nell'installazione aggiornata senza sostituire i sorgenti già montati, il modulo è disponibile separatamente in `/DATA/AppData/ext-catalog-recovery`, montato in sola lettura su `/recovery`. Il comando equivalente, con directory di lavoro `/app`, è:

```sh
python -c "import runpy; runpy.run_path('/recovery/resilience.py', run_name='__main__')"
```

Durante un aggiornamento futuro puoi passare al normale `python resilience.py` dopo aver copiato tutti i nuovi sorgenti in `/app`, quindi rimuovere il mount separato `/recovery`.

## Icona e verifica

`/icon.svg` fornisce l'icona utilizzabile nei metadati `x-casaos` dell'app. L'icona da sola non registra un'app gestibile: il servizio deve essere registrato nel gestore Compose di ZimaOS.

Dopo la ricreazione verifica `/health` in LAN e tramite HTTPS, l'accesso al pannello, i cataloghi conservati e una scansione completata. Il solo healthcheck Docker segnala lo stato ma non riavvia un processo ancora attivo: per l'addon interviene il controllo interno di `resilience.py`.

Sul sistema aggiornato sono stati verificati ricreazione dei servizi, scansione completata, 165 titoli conservati e HTTPS funzionante. Non è stato eseguito un test di blackout o riavvio fisico; l'impostazione BIOS di riaccensione non è stata verificata.
