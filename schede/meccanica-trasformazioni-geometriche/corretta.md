---
id: meccanica-trasformazioni-geometriche
versione: corretta
titolo: Meccanica delle trasformazioni geometriche
indice: Trasformazioni geometriche (meccanica)
quaderno: Matematica 4
pagine: 74-76
cartella: Funzioni / Trasformazioni geometriche
tag: [trasformazioni geometriche, traslazione, dilatazione, riscalare, ribaltamento, grafico di una funzione, prodotto cartesiano, coppie ordinate, piano cartesiano, coordinate, parabola, vertice]
voci: [Trasformazioni geometriche, Grafico di una funzione (definizione), Gamma con pedice f, Prodotto cartesiano R2, Traslare una curva, Riscalare una curva, Spostare una parabola, Equazione della curva traslata]
collegate: [completamento-del-quadrato, immagine-di-una-funzione]
inserita: 2026-12-21
aggiornata: 2026-12-21
---

Qui bisogna padroneggiare l'argomento{~~,~>:~~} la trasformazione delle coordinate nel piano cartesiano {~~$\Phi : \mathbb{R}^2 \Rightarrow \mathbb{R}^2$~>$\Phi : \mathbb{R}^2 \to \mathbb{R}^2$~~}.

Il grafico di una funzione {~~$f : D \in \mathbb{R} \rightarrow \mathbb{R}$~>$f : D \subseteq \mathbb{R} \to \mathbb{R}$~~} è il sottoinsieme del piano cartesiano definito come:

$$\Gamma_f = \{ (x, y) \in \mathbb{R}^2 \mid x \in D, \ y = f(x) \}$$

Si legge: gamma con pedice $f$ $(\Gamma_f)$ è l'insieme delle coppie ordinate $(x, y)$ appartenenti a $\mathbb{R}^2$ tali che $x \in D$ e $y = f(x)$.

↳ Invece {++$f : D \subseteq \mathbb{R} \to \mathbb{R}$ si legge++} "una funzione $f$ definita su un dominio $D$, sottoinsieme di $\mathbb{R}$, a valori in $\mathbb{R}$".

{>>$D$ è un insieme di numeri, quindi va col simbolo $\subseteq$ («è contenuto in»); $\in$ («appartiene a») si usa per i singoli elementi, come in $x \in D$<<}

Quando vedo l'esponente sopra {++(il $2$ di $\mathbb{R}^2$)++}, esso indica il prodotto cartesiano $\mathbb{R}^2 = \mathbb{R} \times \mathbb{R}$, cioè prende due copie di $\mathbb{R}$ e forma tutte le possibili coppie ordinate $(x, y)$. In matematica, $\mathbb{R}^2$ è solo il nome formale dell'intero piano cartesiano. In $\mathbb{R}^2$ $(2, 5) \neq (5, 2)$ (ovviamente!){++: le coppie sono ordinate, conta quale numero viene prima++}.

$\Gamma_f$ è il grafico della funzione $f$.

Definire il grafico non come un semplice disegno, {~~tuttavia~>ma~~} come l'insieme di punti $(x, y)$ che soddisfano l'equazione $y = f(x)$ è ciò che permette di fare le trasformazioni geometriche in modo algebrico{~~,~>:~~} per spostare o ribaltare la curva sul piano, basterà modificare le coordinate $x$ e $y$ dentro quella condizione.

Quindi {~~applicando~>si applica~~} a ogni punto $(x, y) \in \Gamma_f$ una trasformazione geometrica che sposta e riscala separatamente l'asse orizzontale (di un fattore $\frac{1}{k}$ e traslazione $c$) e l'asse verticale (di un fattore $a$ e traslazione $b$), con $a \neq 0$ e $k \neq 0$:

$$\begin{cases} x' = \frac{1}{k} x + c \\ y' = a \cdot y + b \end{cases}$$

↳ Quindi il sistema descrive cosa succede a ogni punto $(x, y)$: orizzontalmente $\left(x' = \frac{1}{k} x + c\right)$ la vecchia ascissa $x$ viene riscalata {++di un fattore++} $\frac{1}{k}$ e poi traslata {~~aggiungere~>aggiungendo~~} $c$; verticalmente $(y' = a \cdot y + b)$ {++la vecchia ordinata $y$++} viene prima riscalata {++di un fattore $a$++}, poi traslata {++aggiungendo $b$++}.

*Che vuol dire riscalare e traslare, come si riscala un punto e che cambia?*

{++Riscalare di un fattore $a$ vuol dire moltiplicare la coordinata per $a$: il punto si allontana dall'asse se $|a| > 1$, si avvicina se $|a| < 1$, e se $a < 0$ passa dall'altra parte (ribaltamento). Traslare di $b$ vuol dire aggiungere $b$: il punto scivola di $b$ e la curva non cambia forma. Es: il punto $(1, 2)$ con $a = 3$ e $b = 1$ va in $(1, \ 3 \cdot 2 + 1) = (1, 7)$.++}

*Come mai $a$ e $\frac{1}{k}$ → come mai è inverso.*

{++Il $\frac{1}{k}$ si capisce guardando l'equazione della curva nuova: rifacendo i passaggi dell'esempio qui sotto si ottiene $y = a \cdot f\big(k(x - c)\big) + b$. La $a$ agisce sul risultato della $f$, quindi riscala in verticale di $a$; la $k$ agisce sulla $x$ prima che entri nella $f$, cioè "al contrario", quindi riscala in orizzontale di $\frac{1}{k}$. Es: $y = (2x)^2$ è la parabola $y = x^2$ stretta in orizzontale di un fattore $\frac{1}{2}$, non allargata di $2$.++}

Ora, conosciamo la formula della vecchia curva, ma vogliamo scoprire la formula nuova{++,++} che parla di $(x', y')$. Diciamo che ho $y = x^2$ e la voglio spostare 3 passi a {~~dx~>destra~~} e 2 sopra:

$$\begin{cases} x' = x + 3 \\ y' = y + 2 \end{cases}$$

il vertice {~~$0,0$~>$(0, 0)$~~} è ora {~~$3,2$~>$(3, 2)$~~}.

• Ora come scrivo l'{~~eq~>equazione~~}? L'unica macchina di calcolo è $y = x^2$, che funziona con le vecchie coordinate.

• Per usare la vecchia macchina partendo dal nuovo punto $(3, 2)$ riavvolgo lo spostamento:

$$\begin{cases} x = x' - 3 \\ y = y' - 2 \end{cases}$$

quindi ora $y' - 2 = (x' - 3)^2$, che è identico a $y = x^2$ {++(è la stessa macchina, con $x' - 3$ al posto di $x$ e $y' - 2$ al posto di $y$)++}. Così {~~$y' = (x' - 3) + 2$~>$y' = (x' - 3)^2 + 2$~~}.

↙ Così ho ricavato il processo per creare un ponte tra i due, e l'{~~eq~>equazione~~} iniziale (col sistema) fa esattamente questo processo, invertendo le {~~eq~>equazioni~~}.

Dalla prima equazione, isolando {~~$x'$~>$x$~~} si ricava {++$x = x' - 3$, e dalla seconda $y = y' - 2$; sostituendo in $y = x^2$ si ritrova $y' - 2 = (x' - 3)^2$.++}{>>sul quaderno il testo si interrompe qui<<}
