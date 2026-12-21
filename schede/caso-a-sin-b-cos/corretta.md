---
id: caso-a-sin-b-cos
versione: corretta
titolo: B) Caso a sin(x) + b cos(x) = k
indice: Equazioni lineari in seno e coseno (a sin(x) + b cos(x) = k)
quaderno: Matematica 4
pagine: 27-28
cartella: Equazioni e Disequazioni / Goniometriche
tag: [equazioni goniometriche, equazioni lineari in seno e coseno, angolo aggiunto, ampiezza, sfasamento, formula di addizione, sinusoide, seno, coseno]
voci: [a sin(x) + b cos(x) = k, Metodo dell'angolo aggiunto, R = radice di a^2 + b^2, Ampiezza R della sinusoide, Sfasamento phi, Equazione lineare in seno e coseno]
collegate: [extra-a-sin-b-cos, tipi-equazioni-goniometriche, metodo-risoluzione-equazione-goniometrica]
inserita: 2026-12-21
aggiornata: 2026-12-21
---

V45{>>vedi pag. 45<<}

Quando si somma un'onda $\sin(x)$ e {++un'onda++} $\cos(x)$ che hanno la stessa frequenza ($x$, non $2x$ o $3x$) il risultato è {--allora--} un'unica onda sinusoidale, {--[illeggibile]--} più alta (con un'ampiezza $R$ maggiore di 1){>>$R$ è maggiore di 1 solo se $a^2 + b^2 > 1$; in generale l'ampiezza è $R = \sqrt{a^2 + b^2}$<<} e spostata di fase di un angolo $\varphi$.

$a\sin(x) + b\cos(x) = R\sin(x + \varphi)$

È utile perché così so già come si comporta $\sin$(angolo): oscilla tra $-1$ (raggiunto {~~da~>in~~} $\frac{3}{2}\pi$) e $+1$ (raggiunto {~~da~>in~~} $\frac{\pi}{2}$); moltiplicando per $R$, l'onda oscilla semplicemente tra $-R$ e $R$.

{++Nell'esempio di pag. 28 ($a = 1$, $b = \sqrt{3}$):++} $R = \sqrt{a^2 + b^2} = 2$, quindi {~~$\boxed{2 \ \text{e} \ -2}$ soluzione~>c'è soluzione solo se $\boxed{-2 \le k \le 2}$~~}

{~~Cioè~>$R$ è cioè~~} il valore che {~~aggiungerei~>raccoglierei (metto fuori dalla parentesi)~~} per arrivare alla formula di addizione.

↳ arrivando a ②$\sin(x + \varphi) = k$

sappiamo che {++il primo membro++} oscilla tra 2 e $-2${++: se $|k| > 2$ non ci sono soluzioni.++}

⚠ Come mai $R = \sqrt{a^2 + b^2}$? Nasce da un trucco algebrico semplicissimo: costringere due numeri qualsiasi $a$ e $b$ a diventare il coseno e il seno di uno stesso angolo $\varphi$, per poi applicare al contrario la formula di addizione del seno.

{++Si divide e si moltiplica per $R$: siccome $\left(\frac{a}{R}\right)^2 + \left(\frac{b}{R}\right)^2 = 1$, esiste un angolo $\varphi$ con $\cos(\varphi) = \frac{a}{R}$ e $\sin(\varphi) = \frac{b}{R}$.++}

$\sin(x) + \sqrt{3}\cos(x) = 2\left(\dfrac{1}{2}\sin(x) + \dfrac{\sqrt{3}}{2}\cos(x)\right)$

Riconosci $\cos(\varphi)$ e $\sin(\varphi)$ nei due numeri dentro la parentesi{++ ($\cos(\varphi) = \frac{1}{2}$, $\sin(\varphi) = \frac{\sqrt{3}}{2}$, quindi $\varphi = \frac{\pi}{3}$)++} e scrivi:

$2\left(\cos\left(\dfrac{\pi}{3}\right)\sin(x) + \sin\left(\dfrac{\pi}{3}\right)\cos(x)\right)$

{++$=$++} $2\sin\left(x + \dfrac{\pi}{3}\right)$

⚠ Non è necessario trovare il valore in mezzo{++ ($\varphi$): per sapere se ci sono soluzioni basta $R$.++}

↳ $3\sin(x) - 4\cos(x) = 4$

$\sqrt{9 + 16} = 5 \qquad \pm 5$ {++($k = 5$ o $k = -5$)++} ha 1 soluzione{++ per periodo; qui $k = 4$ e $-5 < 4 < 5$, quindi le soluzioni sono 2 per periodo.++}

(In caso di $\sqrt{3}\sin\left(3x + \dfrac{\pi}{3}\right) + \cos\left(3x + \dfrac{\pi}{3}\right) = 0$ in $x \in [0, 2\pi)$

prima metto insieme e poi metto {~~$k = T$~>l'argomento uguale a $T$~~}){>>$\sqrt{3}\sin(A) + \cos(A) = 2\sin\left(A + \frac{\pi}{6}\right)$ con $A = 3x + \frac{\pi}{3}$; quindi $2\sin\left(3x + \frac{\pi}{2}\right) = 0$ e si pone $T = 3x + \frac{\pi}{2}$, come a pag. 24<<}
