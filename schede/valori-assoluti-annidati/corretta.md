---
id: valori-assoluti-annidati
versione: corretta
titolo: Risoluzione di equazioni e disequazioni con valori assoluti annidati
cartella: Equazioni e Disequazioni / Valori assoluti
tag: [valore assoluto, modulo, valori assoluti annidati, equazioni, disequazioni, doppia disuguaglianza, sistema, unione]
voci: [Valori assoluti annidati, Moduli annidati, Modulo dentro un modulo, Equazioni con valori assoluti annidati, Disequazioni con valori assoluti annidati]
quaderno: Matematica 5
pagine: 133-134
collegate: [equazione-irrazionale-condizioni-esistenza]
inserita: 2026-12-05
aggiornata: 2026-12-21
---

Il metodo universale prevede di aprire i moduli dall'interno verso l'esterno applicando la definizione di valore assoluto{~~, facendo infine un insieme unione così il modulo interno svanisce.~>: così il modulo interno svanisce, e alla fine si fa l'unione delle soluzioni.~~}

Es: $||x-1|+x| < 3$ o $||2x-1|-x| = 4$

1\) $\begin{cases} x-1 \geq 0 \\ |x-1+x| < 3 \end{cases} \cup \begin{cases} x-1 < 0 \\ |-(x-1)+x| < 3 \end{cases}$

2\) Risolvo i sistemi e poi unisco le soluzioni.

⚠ Tuttavia, prendiamo $||x-1|-3| < 2$ e usiamo la logica:

Dire $||x-1|-3| < 3$ {++(qui la regola è spiegata con $3$ al posto di $2$)++} {~~ha senso se un valore assoluto~>vuol dire che quello che sta dentro il valore assoluto~~} è compreso tra $-3$ e $3$, quindi

$-3 < |x-1| - 3 < 3$

{~~$\begin{cases} -3 < |x-1| - 3 \\ |x-1| - 3 > 3 \end{cases}$~>$\begin{cases} -3 < |x-1| - 3 \\ |x-1| - 3 < 3 \end{cases}$~~}

Ricordandosi che {~~il doppio sistema~>la doppia disuguaglianza~~} equivale a {~~quanto scritto, e quindi~>un sistema:~~}

$A < f(x) < B$ $\qquad$ {++equivale a++} $\qquad$ {~~$\begin{cases} A < f(x) \\ f(x) > B \end{cases}$~>$\begin{cases} A < f(x) \\ f(x) < B \end{cases}$~~}

Si può risolvere serenamente così{++.++}

Occhio, così si può fare di meglio{++: tornando all'esempio con $2$,++}

$-2 < |x-1| - 3 < 2$ posso semplificare senza spezzare {++(sommo $3$ a tutti e tre i membri)++}, ovviamente {++poi++} ragionando per casi

$1 < |x-1| < 5$ $\qquad$ da qui divido {++in due disequazioni++}

$|x-1| < 5$ → $-5 < x-1 < 5$
↳ $-4 < x < 6$

e poi $|x-1| > 1$ $\qquad$ $x < 0 \vee x > 2$
↳ $x-1 > 1$ o $-1 > x-1$

{++Le soluzioni sono quelle comuni alle due: $-4 < x < 0 \ \vee \ 2 < x < 6$.++}
