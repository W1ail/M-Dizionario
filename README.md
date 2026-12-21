# Vocabolario matematico

Gli appunti del quaderno di matematica, trascritti e messi in ordine come un dizionario.
Il sito si apre da qualunque dispositivo e si aggiorna da solo: la guida «Come si usa» è dentro il sito, in alto a destra.

## Com'è fatto l'archivio

```
schede/<id>/letterale.md   il testo esattamente come è scritto nel quaderno
schede/<id>/corretta.md    lo stesso testo con poche correzioni, tutte segnate
cartelle.md                ordine delle cartelle (e cartelle ancora vuote)
sito/                      la pagina: pagina.html, stile.css, app.js
build.py                   mette insieme pagina e schede in _site/index.html
.github/workflows/         pubblica il sito su GitHub Pages a ogni modifica
```

Un argomento = un titolo rosso del quaderno: tutto quello che segue va insieme fino al titolo rosso successivo, anche se continua nella pagina dopo. Ogni argomento è una cartella in `schede/` con i suoi due file.

I dati sono solo questi file di testo. GitHub conserva ogni versione di ogni file: dalla pagina di un file, «History» mostra tutte le modifiche e permette di recuperare quelle vecchie. Il sito non salva niente da nessun'altra parte.

## Intestazione dei file

`corretta.md` porta tutti i dati dell'argomento:

```
---
id: nome-della-cartella
versione: corretta
titolo: Equazioni esponenziali a basi diverse: una sola soluzione grazie alla monotonia
quaderno: Matematica 5
pagine: 128-129
cartella: Analisi / Funzioni / Monotonia
tag: [parola, altra parola]
voci: [Altri nomi con cui trovarla con la ricerca]
collegate: [id-di-un-altro-argomento]
inserita: 2026-12-05
aggiornata: 2026-12-05
---
```

Il `titolo` della versione corretta riassume l'argomento, per capire subito di cosa parla la scheda (senza etichette come «Memorandum» o «Approfondimento»); il titolo rosso del quaderno, così com'è scritto, resta nel `titolo` di `letterale.md`.

Nell'indice A–Z ogni argomento compare una volta sola, col titolo senza un'eventuale etichetta iniziale: «Memorandum - Equazioni a basi diverse» starebbe sotto la E come «Equazioni a basi diverse». Per scegliere un altro nome nell'indice si aggiunge `indice: Nome nell'indice`.

`quaderno` è il nome del quaderno da cui viene l'argomento, `pagine` le sue pagine (una sola, `139`, oppure da-a, `136-137`). Nel sito le pagine compaiono in verde sotto il titolo, accanto al nome del quaderno. Le schede più vecchie potevano avere `fonte: Quaderno p. 129`: il sito ne legge ancora le pagine.

`tipo: esercizio` segna le schede che commentano un esercizio: nel sito hanno il titolo evidenziato in azzurro e l'etichetta «Esercizio», e sopra l'elenco si sceglie Tutto, Teoria o Esercizi. Senza il campo la scheda è di teoria.

`inserita` è il giorno in cui la scheda è entrata nel vocabolario: nel sito compare in piccolo sotto il titolo («Inserita il 10 dicembre 2026»). `aggiornata` invece cambia a ogni modifica.

`letterale.md` basta che abbia `id`, `versione: letterale`, `titolo` (il titolo rosso così com'è), `quaderno` e `pagine`.

## Segni usati nel testo

- Letterale: `(?)` = lettura incerta, `[illeggibile]` = parola che non si legge, `<ins>testo</ins>` = sottolineato come nel quaderno. In fondo, `## Note di trascrizione` elenca i dubbi.
- Corretta (notazione CriticMarkup): `{++aggiunto++}`, `{--tolto--}`, `{~~vecchio~>nuovo~~}`, `{>>commento<<}`. Maiuscole e punteggiatura si correggono senza segnarle.
- Formule in LaTeX tra `$…$` (nel testo) e `$$…$$` (a parte), mostrate con KaTeX.
- Nessuna virgola dentro un singolo tag o voce.

## Cartelle

La cartella di una scheda è il campo `cartella:` del suo `corretta.md` (le parti separate da `/` sono le sottocartelle). `cartelle.md` decide solo l'ordine e tiene le cartelle ancora vuote: ogni rientro di due spazi è una sottocartella. Una cartella usata da una scheda ma assente da `cartelle.md` compare comunque, in ordine alfabetico in fondo.

Dal sito: Cartelle › Modifica, oppure la vista Mappa (l'albero disegnato), poi «Salva su GitHub». Il sito aggiorna da solo `cartelle.md` e il campo `cartella:` delle schede spostate, con un unico salvataggio nella cronologia.

## Modificare una scheda dal sito

Nella scheda, «Modifica» apre titolo, tipo, quaderno, pagine, parole chiave, altri nomi, schede collegate e testo (versione corretta o letterale), con anteprima delle formule. «Salva su GitHub» riscrive solo quel file e aggiorna `aggiornata:`. Se nel frattempo il file è cambiato su GitHub, il sito chiede prima di sovrascrivere (la versione precedente resta comunque nella cronologia).

## Pubblicazione

A ogni modifica del ramo `main`, il workflow `Pubblica il sito` esegue `python3 build.py` e pubblica `_site/` su GitHub Pages (circa un minuto). Per provarlo sul computer: `python3 build.py` e apri `_site/index.html`.
