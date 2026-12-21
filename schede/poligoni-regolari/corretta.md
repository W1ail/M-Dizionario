---
id: poligoni-regolari
versione: corretta
titolo: Poligoni regolari, proprietà e caratteristiche (approfondimento sulle diagonali)
indice: Poligoni regolari
quaderno: Matematica 5
pagine: 145-147
cartella: Geometria / Poligoni regolari
tag: [poligoni regolari, angolo al centro, angolo esterno, angolo interno, diagonali, numero di diagonali, apotema, raggio, area, semiperimetro, combinatoria, formule inverse]
voci: [Numero di diagonali di un poligono, Formula delle diagonali n(n-3)/2, Angolo interno di un poligono regolare, Angolo esterno di un poligono regolare, Angolo al centro di un poligono regolare, Apotema, Area di un poligono regolare, Numero di lati dall'angolo]
collegate: [triangoli-notevoli, poligoni-inscritti-stessa-circonferenza, ottagono-regolare-rettangolo, corda-vista-sotto-un-angolo, proprieta-isoperimetriche]
inserita: 2026-12-10
aggiornata: 2026-12-21
---

Un poligono regolare è contemporaneamente equilatero (tutti i lati uguali) ed equiangolo (tutti gli angoli interni uguali). Ogni poligono regolare è inscrivibile in una circonferenza (raggio $R$) e circoscrivibile {++a una circonferenza++} (di raggio $a$, detto apotema{++)++}.

1\) <ins>Angoli, diagonali e simmetrie</ins> (valgono per ogni $n$)

• <ins>Angolo al centro e angolo esterno</ins>

$$\alpha_{\text{est}} = \alpha_c = \frac{360°}{n} \qquad (n = \text{numero lati})$$

• <ins>Angolo interno</ins>

È il supplementare dell'angolo esterno, da lì la celebre formula

$$\frac{(n-2) \cdot 180°}{n} \qquad \text{ossia} \qquad 180° - \frac{360°}{n}$$

• <ins>Numero di diagonali</ins>

Si conosce la celebre formula $D_{\text{tot}} = \frac{n(n-3)}{2}$ per il calcolo delle diagonali, ma {~~capendo~>vediamo~~} il perché di questa formula:

1\) Per arrivarci logicamente partiamo dalla necessità di collegare i vertici: in tutto ho $n$ vertici.

2\) Per una diagonale bisogna collegare i vertici non adiacenti, quindi per ogni vertice ho $n-2$ vertici {++(tolti i 2 adiacenti)++}, tuttavia non posso collegare un vertice a se stesso, quindi ho $n-3$ vertici che posso scegliere. {~~Da ogni vertice $n$, posso combinarlo~>Ognuno degli $n$ vertici posso collegarlo~~} con $n-3$ vertici, ossia $n \cdot (n-3)$.

3\) Notiamo una cosa: così si contano le diagonali due volte. Basti pensare che in un quadrato ci sono 4 vertici, e la diagonale {~~1/2 è uguale a 2/1~>1/3 è uguale a 3/1~~}, tuttavia viene contata due volte, quindi

$$\frac{n(n-3)}{2}$$

{>>nel quaderno «la diagonale 1/2 è uguale a 2/1»: numerando i vertici del quadrato in ordine, 1/2 sarebbe un lato, quindi ho messo 1/3<<}

(Con la combinatoria $\binom{n}{2}$ → tutti i possibili segmenti tra vertici, meno il numero di lati, quindi {~~$\binom{n}{2} - n \rightarrow \frac{n(n-3)}{2}$~>$\binom{n}{2} - n = \frac{n(n-3)}{2}$~~}.)

⚠ La questione delle diagonali va molto più nel dettaglio di così.

2\) <ins>La struttura interna: centro, raggio e apotema $a$</ins>

Congiungendo il centro $O$ con tutti i vertici, si divide il poligono in $n$ triangoli isosceli congruenti, con lati obliqui $R$, angolo al vertice $\frac{360°}{n} = \alpha_c$. Tracciando l'altezza di uno di questi triangoli (che è l'apotema $a$), si ottiene un triangolo rettangolo fondamentale {++con ipotenusa $R$, cateti $a$ e $\frac{L}{2}$ e angolo $\frac{180°}{n}$ nel centro++}.

Da lì $\frac{n \cdot L \cdot a}{2} = \text{Area} = p \cdot a$ {++($p$ = semiperimetro)++}

$$\text{Area} = \frac{n}{2} R^2 \sin\left(\frac{360°}{n}\right)$$

⚠ Solo nell'esagono regolare i triangoli sono tutti equilateri.

⚠ Inoltre bisogna ricordarsi che è sempre possibile utilizzare le formule inverse.

Es: angolo {++interno++} $144°$, calcola {~~i lati~>il numero di lati~~}.

$180 - 144 = 36$ {++(angolo esterno)++} $\qquad$ {~~$n = \frac{360°}{36°} = n = 10$~>$n = \frac{360°}{36°} = 10$~~}
