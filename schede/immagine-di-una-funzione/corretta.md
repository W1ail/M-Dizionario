---
id: immagine-di-una-funzione
versione: corretta
titolo: Come si calcola l'immagine di una funzione
indice: Immagine di una funzione
quaderno: Matematica 5
pagine: 137-138
cartella: Funzioni / Immagine
tag: [immagine, insieme immagine, funzione inversa, metodo algebrico, funzione composta, monotonia, vertice, limiti, massimo, minimo, seno]
voci: [Immagine di una funzione, Insieme immagine, Calcolare l'immagine, Metodo algebrico (immagine), Costruzione a catena (immagine), Immagine e funzione inversa]
collegate: [completamento-del-quadrato, funzione-composta-sale-e-scende]
inserita: 2026-12-10
aggiornata: 2026-12-10
---

Ricordando che l'immagine di una funzione è l'insieme dei valori effettivamente raggiunti {~~dall'asse $y$~>sull'asse $y$~~}, per calcolare l'immagine di una funzione si usano 3 strategie, a seconda di come è scritta la formula:

1\) <ins>Isolare la $x$ in funzione di $y$</ins> (metodo algebrico)

Pongo $y = f(x)$ e isolo la $x$, notando per quali valori {~~l'eq~>l'equazione~~} ha senso.

{~~$y = \frac{2x+1}{x-1} \rightarrow x = \frac{y+1}{y-2} \Rightarrow \text{Im} \ \mathbb{R}/\{2\}$~>$y = \frac{2x+1}{x-1} \rightarrow x = \frac{y+1}{y-2} \Rightarrow \text{Im}(f) = \mathbb{R} \setminus \{2\}$~~} {++(il denominatore $y - 2$ non può essere $0$)++}

2\) <ins>Costruzione a catena dall'interno verso l'esterno</ins>

Se la funzione nasce trasformando un pezzo elementare di cui si conosce già l'immagine, si parte da quel pezzo applicando le operazioni un pezzo alla volta.

$f(x) = 3 - 2\sin(x)$: $\quad$ $\sin(x) \in [-1, 1]$, quindi {++$-2\sin(x) \in$++} $[-2, 2]$ e {++$3 - 2\sin(x) \in$++} $[1, 5] = \text{Im}(f)$

3\) <ins>Monotonia, vertici e limiti (quando la $x$ non si può isolare)</ins>

Per polinomi, funzioni miste (come $f(x) = x + e^x$) si divide il dominio in intervalli in cui la funzione è continua e monotona, si calcolano i valori di max/min {++e i limiti agli estremi degli intervalli++} e si ragiona per casi.

⚠ Se riesco a scrivere l'inversa, l'immagine coincide con il dominio dell'inversa {++(come nel metodo 1: $x = \frac{y+1}{y-2}$ esiste per $y \neq 2$)++}.
