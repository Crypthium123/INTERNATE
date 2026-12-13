var e=`@thermo\r
* Gaz parfait : $PV = nRT$, avec $P$ en Pa, $V$ en m³, $T$ en K et $R = 8{,}314$ J/(mol·K)\r
* Kelvin : $T(\\text{K}) = \\theta(°\\text{C}) + 273{,}15$\r
* Chauffer sans changer d’état : $Q = m\\,c\\,\\Delta T$\r
* Changer d’état : $Q = m\\,L$, et la température reste constante (le palier)\r
* Premier principe : $\\Delta U = W + Q$ (comptés positifs quand le système les reçoit)\r
* Flux thermique : $\\Phi = \\dfrac{\\Delta T}{R_{th}}$ et pour une paroi $R_{th} = \\dfrac{e}{\\lambda S}$\r
* Loi de Newton : $T(t) = T_a + (T_0 - T_a)\\,e^{-t/\\tau}$\r
+ Convertis tout en unités du système international (Pa, m³, K, kg, J).\r
+ Repère les changements d’état entre la température de départ et celle d’arrivée.\r
+ Additionne les $m\\,c\\,\\Delta T$ de chaque morceau et les $m\\,L$ des paliers.\r
+ Vérifie le signe : positif si le système reçoit, négatif s’il cède.\r
= Chauffer 1 kg d’eau de 20 à 100 °C : $Q = 1 \\times 4180 \\times 80 = 334\\,400$ J, soit environ 334 kJ.\r
! La température d’un gaz parfait s’écrit toujours en kelvins : 20 °C, c’est 293 K, pas 20.\r
! Pendant un changement d’état, on chauffe mais la température ne monte pas.\r
? Que vaut 27 °C en kelvins ? | 300 K | 27 K | 246 K >> On ajoute 273 : 27 + 273 = 300 K.\r
? Pendant que la glace fond à 0 °C, sa température… | reste à 0 °C | monte doucement | baisse >> Toute l’énergie sert à casser les liaisons : c’est le palier de fusion.\r
? Si on double la température absolue d’un gaz à volume constant, sa pression… | double | reste la même | est divisée par deux >> $P = nRT/V$ : $P$ est proportionnelle à $T$.\r
? Pour mieux isoler un mur, il faut une résistance thermique… | plus grande | plus petite | nulle >> Plus $R_{th}$ est grande, plus le flux $\\Phi = \\Delta T / R_{th}$ est faible.\r
\r
@cinetique\r
* Vitesse de disparition : $v = -\\dfrac{d[A]}{dt}$\r
* Ordre 1 : $v = k[A]$ et $[A](t) = [A]_0\\,e^{-kt}$\r
* Temps de demi-réaction : la durée pour que la moitié du réactif ait disparu ; à l’ordre 1, $t_{1/2} = \\dfrac{\\ln 2}{k}$\r
* Facteurs cinétiques : température, concentration, catalyseur, surface de contact\r
* Catalyseur : accélère la réaction sans être consommé, en abaissant l’énergie d’activation\r
* Loi d’Arrhenius : $k = A\\,e^{-E_a/RT}$\r
+ Trace $[A]$ en fonction du temps.\r
+ Lis $t_{1/2}$ à la moitié de $[A]_0$.\r
+ Pour tester l’ordre 1, trace $\\ln[A]$ : on doit obtenir une droite de pente $-k$.\r
+ La vitesse à un instant est l’opposé de la pente de la tangente.\r
= $k = 0{,}1$ s⁻¹ : $t_{1/2} = 0{,}693 / 0{,}1 \\approx 6{,}9$ s ; après 3 demi-vies, il reste 1/8 du réactif.\r
! À l’ordre 1, le temps de demi-réaction ne dépend pas de la concentration de départ.\r
! Un catalyseur ne change pas l’état final : il fait seulement arriver plus vite au même endroit.\r
? À l’ordre 1, après deux temps de demi-réaction, il reste… | un quart du réactif | la moitié du réactif | rien >> 1/2 puis 1/2 de la moitié : 1/4.\r
? Que fait un catalyseur ? | Il accélère la réaction sans être consommé | Il augmente la quantité de produit | Il est consommé comme un réactif >> Il abaisse la barrière d’énergie, l’état final est le même.\r
? Pour une réaction d’ordre 1, le graphe de ln[A] en fonction du temps est… | une droite de pente −k | une parabole | une droite de pente k >> $\\ln[A] = \\ln[A]_0 - kt$.\r
`;export{e as default};