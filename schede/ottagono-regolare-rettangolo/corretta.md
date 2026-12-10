---
id: ottagono-regolare-rettangolo
versione: corretta
titolo: Dato un ottagono regolare di lato L, il rettangolo che ha due lati coincidenti con due lati paralleli dell'ottagono ha area? (E)
indice: Ottagono regolare e rettangolo (area)
quaderno: Matematica 5
pagine: 148-149
tipo: esercizio
cartella: Geometria / Poligoni regolari
tag: [esercizio, ottagono regolare, rettangolo, area, metodo dei bordi, scomporre la figura, triangoli notevoli, 45-45-90, poligoni regolari]
voci: [Metodo dei bordi, Ottagono regolare e rettangolo, Area con il metodo dei bordi, Scomporre un poligono regolare in figure notevoli]
collegate: [triangoli-notevoli, poligoni-regolari, poligoni-inscritti-stessa-circonferenza]
inserita: 2026-12-10
aggiornata: 2026-12-10
---

Qui bisogna ragionare per sezioni, dividendo il poligono in figure notevoli e calcolando l'area pezzo per pezzo. Il metodo si chiama <ins>metodo dei bordi</ins>: così si seziona un poligono regolare in sotto poligoni/triangoli notevoli di cui possiamo sfruttare le proprietà {~~[illeggibile] 145 M(5) e 143 M(5)~>(pag. 145 e 143 di Matematica 5: [Poligoni regolari](#poligoni-regolari) e [Triangoli notevoli](#triangoli-notevoli))~~}. Infatti{++,++} sfruttando le proprietà dei triangoli che si formano, si riuscirà a lavorare e ricavare altezze e basi dei rettangoli senza alcun tipo di problema.

⚠ Ricorda di: calcolare gli angoli, prolungare i lati orizzontali e perpendicolari, poi risolvere i triangoli notevoli che compariranno ai lati nascosti dei quadrati/rettangoli, così da assemblare poi le aree finali!

⚠ Quando {++l'esercizio++} {~~da~>dà~~} la circonferenza ci si sposta su {~~148 M(5)~>pag. 148 ([Due poligoni diversi inscritti nella stessa circonferenza](#poligoni-inscritti-stessa-circonferenza))~~} e si lavora dal centro; se invece {~~da~>dà~~} solo il lato $L$, si resta sui bordi.

($R$ è il lato di tutti i triangoli, quello fa da ponte. Senza di esso, o si ricava alternativamente, oppure c'è {++solo++} il lato e bisogna ragionare scomponendo la figura, poiché il ponte non c'è: quindi si vedono le figure interne con componenti uguali ad $L$ e si fa il calcolo. Occhio: cercare {++una++} corrispondenza diretta ottagono = rettangolo {++è un errore, perché++} salta il passaggio intermedio di spezzare la figura. Infatti poi sarà coi pezzi della prima che si costruirà la seconda, e non direttamente dalla prima alla seconda per relazione diretta e senza costruzione.)

{++Soluzione: i lati obliqui dell'ottagono sono ipotenuse di triangoli $45°$-$45°$-$90°$ con cateti $\frac{L}{\sqrt{2}}$, quindi la distanza tra due lati paralleli è $L + 2 \cdot \frac{L}{\sqrt{2}} = L(1 + \sqrt{2})$. Il rettangolo ha lati $L$ e $L(1 + \sqrt{2})$, quindi $\text{Area} = L^2(1 + \sqrt{2})$.++}
