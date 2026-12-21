---
id: disequazioni-irrazionali
versione: corretta
titolo: Disequazioni irrazionali: come costruire i sistemi
cartella: Equazioni e Disequazioni / Irrazionali
tag: [disequazioni irrazionali, radice quadrata, sistema, segno del secondo membro, elevare al quadrato, maggiore-uguale, minore-uguale]
voci: [Disequazioni con la radice, Radice minore di B (disequazioni irrazionali), Radice maggiore di B (disequazioni irrazionali), Sistemi delle disequazioni irrazionali]
quaderno: Matematica 5
pagine: 131-132
collegate: [equazione-irrazionale-condizioni-esistenza]
inserita: 2026-12-05
aggiornata: 2026-12-21
---

Per impostare il sistema basta solo un po' di buon senso:

\- per le radici ($\sqrt{A}$): "una radice (quando esiste) è sempre un numero $\geq 0$: come si comporta rispetto al segno del secondo membro B?"

### Come ricostruire le disequazioni irrazionali

• Caso $\sqrt{A} < B$ (un solo sistema)

↳ si ragiona su B{~~, può~>: può~~} una quantità {~~negativa~>positiva (la radice)~~} essere minore di un numero {~~positivo~>negativo~~}? No. {++Quindi B deve essere positivo.++}

1\) $A \geq 0$ → sempre {++(la radice deve esistere)++}

2\) $B > 0$

3\) ora che entrambi i lati sono positivi si eleva {~~a potenza~>al quadrato~~}{++: $A < B^2$++}

Es: $\sqrt{x+3} < x+1$

$\begin{cases} x+3 \geq 0 \\ x+1 > 0 \\ x+3 < (x+1)^2 \end{cases}$ $\qquad$ $\begin{cases} A \geq 0 \\ B > 0 \\ A < B^2 \end{cases}$

{++Soluzione dell'esempio: $x > 1$.++}

• Caso $\sqrt{A} > B$ $\qquad$ Es: $\sqrt{x+5} > x-1$

Qui la B può serenamente essere minore di 0, si divide {~~per~>secondo~~} gli scenari di B{++:++}

↳ {++se++} B è negativo, lì qualunque {~~base~>radice~~} è superiore a B {++(basta che esista)++}{~~ e B~>; se B~~} è positivo {++si eleva al quadrato++}, allora:

$\begin{cases} A \geq 0 \\ B < 0 \end{cases} \cup \begin{cases} B \geq 0 \\ A > B^2 \end{cases}$

{++Soluzione dell'esempio: $-5 \leq x < 4$.++}

In ogni modo basta saper {~~scindere~>distinguere~~} i casi di B sotto 0 {++(con $B < 0$, $\sqrt{A} < B$ è impossibile, mentre $\sqrt{A} > B$ è sempre vera dove la radice esiste)++} per dedurre quale sistema richiede il suo ragionamento.

### Come cambiano i due sistemi per maggiore-uguale e minore-uguale

↳ $\sqrt{A} \leq B$ $\qquad$ $\begin{cases} A \geq 0 \\ B \geq 0 \\ A \leq B^2 \end{cases}$ rispetto a {++quello di $\sqrt{A} < B$++} {~~$\begin{cases} A \geq 0 \\ B > 0 \\ A^2 < B^2 \end{cases}$~>$\begin{cases} A \geq 0 \\ B > 0 \\ A < B^2 \end{cases}$~~}

↳ $\sqrt{A} \geq B$ $\qquad$ $\begin{cases} A \geq 0 \\ B < 0 \end{cases} \cup \begin{cases} B \geq 0 \\ A \geq B^2 \end{cases}$ rispetto a {++quello di $\sqrt{A} > B$++} {~~$\begin{cases} A \geq 0 \\ B < 0 \\ \cup \\ B \geq 0 \\ A \geq B^2 \end{cases}$~>$\begin{cases} A \geq 0 \\ B < 0 \end{cases} \cup \begin{cases} B \geq 0 \\ A > B^2 \end{cases}$~~}

{>>negli ultimi due sistemi a destra ho corretto $A^2 < B^2$ in $A < B^2$ e $A \geq B^2$ in $A > B^2$: sono i casi stretti, come nei sistemi più in alto<<}
