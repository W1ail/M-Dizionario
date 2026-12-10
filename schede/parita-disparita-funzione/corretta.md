---
id: parita-disparita-funzione
versione: corretta
titolo: Riconoscere parità e disparità di una funzione
indice: Parità e disparità di una funzione
quaderno: Matematica 5
pagine: 136-137
cartella: Funzioni / Parità e disparità
tag: [funzione pari, funzione dispari, parità, disparità, simmetria, somma di funzioni, prodotto di funzioni, quoziente di funzioni, composizione, funzione composta, funzione nulla, origine]
voci: [Funzioni pari e dispari, Pari o dispari (funzioni), Tabella pari e dispari, Simmetrie di una funzione, Parità della funzione composta, Somma di una pari e una dispari]
collegate: [funzione-composta-sale-e-scende]
inserita: 2026-12-10
aggiornata: 2026-12-10
---

Quando c'è una funzione costruita unendo due funzioni $f$ e $g$ (su domini simmetrici) si può prevedere il risultato senza fare tutti i calcoli seguendo questa tabella{++ (ricorda: $f$ è pari se $f(-x) = f(x)$, dispari se $f(-x) = -f(x)$)++}:

| | Pari + Pari | Dispari + Dispari | Pari + Dispari |
|---|---|---|---|
| Somma / Differenza | Pari | Dispari | Né pari né dispari |
| Prodotto / Quoziente $(f \cdot g)$ o $(f/g)$ | Pari | Pari | Dispari |
| Composizione $(f \circ g)$ ossia {~~$(f(g(x))$~>$f(g(x))$~~} | Pari | Dispari | Pari |

⚠ Per l'ultima: vince la pari, basta che anche solo una sia pari, perché il meno sparisca.

⚠ La somma di una pari e una dispari <ins>non</ins> è <ins>sempre</ins> né pari né dispari, poiché esiste la funzione nulla $y = 0$ che è sia pari che dispari: sommandola a una dispari si ottiene una dispari.

⚠ Caso bonus della composizione: se la funzione interna $g$ è pari, allora $f(g(x))$ è sempre pari {++(infatti $f(g(-x)) = f(g(x))$)++}, anche quando la funzione esterna {~~$g$ è pari~>$f$ è dispari~~}, anche quando la funzione esterna $f$ non ha alcuna simmetria.

{>>nel quaderno c'è «la funzione esterna $g$ è pari», ma $g$ è la funzione interna: ho messo il caso che sembra voluto, $f$ dispari<<}

Es: $e^{x^2}$ {++e $\ln(x^2)$++} sono pari, poiché $x^2$ trasforma $-x$ in $x$ {++(infatti $(-x)^2 = x^2$)++} prima ancora che intervenga l'esponenziale o il logaritmo.

(Se sostituendo {--$f(0)$ quindi--} $x = 0$ {++(cioè calcolando $f(0)$)++} non esce $0$, sicuro non è dispari.)

(Le funzioni dispari passano tutte per {~~il dominio~>l'origine $(0, 0)$~~})! Occhio: solo se $0$ è nel dominio{++. Per++} es{++empio++} $f(x) = \frac{1}{x}$ {~~può essere~>è~~} dispari{++, ma non passa per l'origine perché $0$ non è nel dominio++}.
