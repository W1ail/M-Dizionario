---
id: ipotesi-razionale-irrazionale
versione: corretta
titolo: Memorandum - L'ipotesi di un razionale-irrazionale
indice: Razionale o irrazionale (l'ipotesi per assurdo)
quaderno: Matematica 4
pagine: 53-56
cartella: Numeri / Razionali e irrazionali
tag: [numeri razionali, numeri irrazionali, chiusura, insieme Q, dimostrazione per assurdo, controesempio, radice quadrata, espressione irrazionale, contraddizione]
voci: [Razionale o irrazionale, Chiusura dei razionali, Dimostrazione per assurdo, Quando un'espressione è irrazionale, Radice di un razionale, Controesempio]
collegate: []
inserita: 2026-12-21
aggiornata: 2026-12-21
---

{~~Irrazionali sono <ins>chiusi</ins> $(\mathbb{Q})$~>I razionali $(\mathbb{Q})$ sono <ins>chiusi</ins>~~} rispetto a: somma, sottrazione, moltiplicazione, divisione {++(per un numero diverso da $0$)++} e potenze intere.

{>>sono i razionali a essere chiusi: gli irrazionali no, per esempio $\sqrt{2} \cdot \sqrt{2} = 2$<<}

Ciò significa che se si combinano razionali usando solo queste operazioni, si ottiene <ins>sempre</ins> un razionale.

{~~Ciò~>$\mathbb{Q}$~~} essendo chiuso rispetto a {~~$+$ ; $\div$ $-$~>$+$, $-$, $\times$, $\div$~~} e l'elevamento a potenza {++intera++}, se si applicano solo queste {++a numeri razionali++} non può mai uscire un irrazionale.

1\) Quindi impongo che {~~l'equazione sia~>l'espressione $E(x)$ sia uguale a~~} un numero razionale qualunque: $E(x) = q$.

2\) Provo a isolare $x$: $\quad x =$ formula {++in++} $q$.

Caso A: la formula per $x$ usa solo $q$, numeri razionali e operazioni $+$, $-$, $\times$, $:$, ^ {++(potenze intere)++}.

Caso 1 ↳ $x$ è costruito dentro $\mathbb{Q}$, {++quindi++} è costretto a essere {~~irrazionale~>razionale~~} (ma il testo dice che è irrazionale $\Rightarrow$ è una contraddizione{++: quindi $E(x)$ non può essere razionale, è sempre irrazionale++}).

{++Es: $E(x) = \sqrt{x}$ con $x$ irrazionale.++} Ossia $\sqrt{x} = q$ → razionale.

Elevo {~~a potenza~>al quadrato~~}: $x = q^2$ → un razionale. Il punto è che $q^2 = \dfrac{a^2}{b^2} = x$ {++(con $q = \frac{a}{b}$, $a$ e $b$ interi)++}: dire che $x$ è irrazionale significa dire irrazionale = razionale. Se a sx c'è {~~l'~>un~~} irrazionale, a dx {~~c'è l'~>ci deve essere un~~} irrazionale per bilanciare; siccome ho applicato a dx un elevamento {++a potenza++} e $q$ è razionale, non torna. Quindi l'ipotesi che $\sqrt{x}$ = razionale non torna{++: $\sqrt{x}$ è irrazionale++}.

Es: $E(x) = 3x + 1$ {++con $x$ irrazionale++} è sempre irrazionale.

$3x + 1 = q \Rightarrow x = \dfrac{q - 1}{3}$. Dire che $x$ è solo irrazionale e $q$ è razionale porta a dire {++che++} $\dfrac{q - 1}{3}$ è sempre, solo razionale{++, ma è uguale a $x$, irrazionale++}: può essere irrazionale = razionale? No, quindi $3x + 1$ è sempre irrazionale.

Caso 2 ↳ $E(x) = x^2$ (NON necessariamente irrazionale)

$x^2 = q$ → razionale $\qquad x = \sqrt{q}$

↳ qui {++la radice++} rompe la chiusura dei razionali {++(non è tra le operazioni "sicure")++}, ossia può essere che $\underset{\text{irr}}{\underset{\downarrow}{x}} = \underset{\text{irr}}{\underset{\downarrow}{\sqrt{\text{raz}}}}$: sì!

Allora posso sostituire un valore valido {++(es: $x = \sqrt{2}$ è irrazionale, ma $x^2 = 2$ è razionale)++}:

$x^2 = q$ significa $x = \sqrt{q}$ {++(oppure $x = -\sqrt{q}$)++}.

Quindi se $x = \sqrt{q}$, allora $x^2 = q$ ✓,
quindi c'è un valore di $x$ che ridà un razionale.

**Dimostrazione per assurdo:** {~~dimostro che sia vera~>per dimostrare che un'affermazione è vera~~} al 100% {~~ammettendo~>ammetto~~} che sia falsa{~~,~>:~~} se con dei passaggi algebrici giungo alla conclusione che <ins>non</ins> può essere falsa {++(arrivo a una contraddizione)++}, allora provo che {~~sia~>è~~} vera.

Riscrivendo in {~~eq~>equazioni~~} equivalenti: se dico $x = \sqrt{q}$ con $x$ irr e $q$ raz, e ha senso, allora, essendo equivalente a $x^2 = q$, {--allora--} $x^2$ {++(con $x$ irr)++} può ridare un razionale.

⚠ Mi conviene la dimostrazione per assurdo ogni volta che l'affermazione è vaga o riguarda infiniti casi, o una proprietà.

{++Al contrario, per far cadere un'affermazione++} {~~Posso~>posso~~} trovare un solo caso per romperla {++(un controesempio)++}: trovare un punto di rottura equivale a fare questo processo molto rigorosamente.

⚠ Se la $x$ sparisce è razionale. Sempre {++(es: $E(x) = (x + 1) - x = 1$: la $x$ si semplifica e resta un razionale, qualunque sia $x$)++}.
