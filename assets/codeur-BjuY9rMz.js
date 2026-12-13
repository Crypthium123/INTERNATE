import{C as e,F as t,f as n,m as r}from"./dom-BXACtJmH.js";import{i,s as a}from"./kit-Biftlj57.js";import{c as o,n as s,r as c,s as l}from"./socle-DaBdSJN9.js";var u={"Le pas à pas":`# Appuie sur Lancer, puis avance avec les flèches.
notes = [12, 15, 9, 17]
total = 0
for n in notes:
    total = total + n
moyenne = total / len(notes)
print("Moyenne :", moyenne)
`,Fleur:`from turtle import *
couleurs = ["red", "orange", "gold", "lime", "cyan", "violet"]
speed(0)
for i in range(72):
    color(couleurs[i % 6])
    for cote in range(4):
        forward(130)
        right(90)
    right(5)
`,Arbre:`from turtle import *
def branche(longueur):
    if longueur < 9:
        return
    width(longueur / 12)
    color("sienna" if longueur > 30 else "limegreen")
    forward(longueur)
    left(28)
    branche(longueur * 0.74)
    right(56)
    branche(longueur * 0.74)
    left(28)
    penup()
    backward(longueur)
    pendown()

left(90)
penup()
goto(0, -190)
pendown()
branche(105)
`,Flocon:`from turtle import *
def koch(longueur, n):
    if n == 0:
        forward(longueur)
        return
    for angle in (60, -120, 60, 0):
        koch(longueur / 3, n - 1)
        left(angle)

penup()
goto(-170, 100)
pendown()
color("deepskyblue")
width(2)
for cote in range(3):
    koch(340, 3)
    right(120)
`,Tri:`def tri_selection(t):
    for i in range(len(t)):
        mini = i
        for j in range(i + 1, len(t)):
            if t[j] < t[mini]:
                mini = j
        t[i], t[mini] = t[mini], t[i]
    return t

print(tri_selection([8, 3, 5, 1, 9]))
`,Récursivité:`def factorielle(n):
    if n == 0:
        return 1
    return n * factorielle(n - 1)

print(factorielle(5))
`,Fibonacci:`a, b = 0, 1
suite = []
while a < 100:
    suite.append(a)
    a, b = b, a + b
print(suite)
`},d={NameError:`Ce nom n’existe pas : faute de frappe, ou variable jamais créée ?`,SyntaxError:`Python ne comprend pas cette ligne : parenthèse, guillemet ou deux-points oublié ?`,IndentationError:`Le décalage en début de ligne n’est pas bon : quatre espaces après un deux-points.`,TypeError:`Tu mélanges des types, par exemple un texte et un nombre.`,IndexError:`Tu demandes une case qui n’existe pas dans la liste.`,KeyError:`Cette clé n’existe pas dans le dictionnaire.`,ZeroDivisionError:`Division par zéro.`,ValueError:`La valeur ne convient pas, par exemple int("abc").`,AttributeError:`Cet objet n’a pas cette méthode.`,RecursionError:`La fonction s’appelle sans fin : il manque un cas d’arrêt.`,EOFError:`Le programme attend une saisie : ce studio n’a pas de clavier, utilise l’outil Python.`},f=/(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|\b(False|None|True|and|as|assert|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\b|\b(abs|all|any|bool|dict|enumerate|float|input|int|len|list|map|max|min|open|print|range|reversed|round|set|sorted|str|sum|tuple|type|zip)\b|\b(\d+(?:\.\d+)?)\b|(\w+)(?=\()/g;function p(e){let t=[],n=0;for(let i of e.matchAll(f)){let a=[`com`,`txt`,`mot`,`fn`,`nb`,`app`][i.slice(1).findIndex(e=>e!==void 0)];i.index>n&&t.push(e.slice(n,i.index)),t.push(r(`span`,{class:`py-${a}`},i[0])),n=i.index+i[0].length}return t.push(e.slice(n)),t}function m(f,m){let h=m.memoire(`codeur`,{code:u[`Le pas à pas`]}),g=null,_=null,v=null,y=0,b=!1,x=4,S=`pas`,C=r(`textarea`,{class:`py-in`,spellcheck:`false`,autocapitalize:`off`,autocomplete:`off`,"aria-label":`Le programme Python`,wrap:`off`}),w=r(`pre`,{class:`py-fond`,"aria-hidden":`true`}),T=r(`div`,{class:`py-num`,"aria-hidden":`true`}),E=r(`i`,{class:`py-ligne`,hidden:!0}),D=r(`div`,{class:`py-ed`},T,r(`div`,{class:`py-zone`},E,w,C)),O=r(`pre`,{class:`py-sortie`,"aria-live":`polite`},`Le résultat s’affichera ici.`),k=r(`canvas`,{class:`py-tortue`,hidden:!0,role:`img`,"aria-label":`Dessin de la tortue`}),A=r(`div`,{class:`st-code`},D,r(`div`,{class:`py-bas`},O,k)),j=r(`div`,{class:`pile-v`}),M=r(`div`,{class:`py-vars`});C.value=typeof h.v.code==`string`?h.v.code:u[`Le pas à pas`];function N(){n(w,p(C.value),`
`);let e=C.value.split(`
`).length;n(T,Array.from({length:e},(e,t)=>r(`span`,{},t+1))),C.style.height=w.style.minHeight=`${e*26+60}px`,C.style.width=`100%`,C.style.width=`${Math.max(C.scrollWidth,C.clientWidth)}px`}C.addEventListener(`input`,()=>{h.v.code=C.value.slice(0,2e4),h.ecrire(),v=null,E.hidden=!0,N(),K()}),C.addEventListener(`keydown`,e=>{let{selectionStart:t,selectionEnd:n}=C,r=r=>{e.preventDefault(),C.setRangeText(r,t,n,`end`),C.dispatchEvent(new Event(`input`))};if(e.key===`Escape`)W.focus();else if(e.key===`Tab`&&!e.shiftKey)r(`    `);else if(e.key===`Enter`&&(e.ctrlKey||e.metaKey))e.preventDefault(),I();else if(e.key===`Enter`){let e=C.value.slice(0,t).split(`
`).at(-1);r(`\n${/^\s*/.exec(e)[0]}${/:\s*$/.test(e)?`    `:``}`)}});let P=()=>{g?.terminate(),g=null,clearTimeout(_),F(!1)},F=e=>{W.disabled=e,n(W,t(e?`timer`:`play`),e?`Un instant…`:`Lancer`)};function I(){b=!1,F(!0),O.classList.remove(`rate`),O.textContent=g?``:`Démarrage de Python, quelques secondes la première fois…`,g||(g=new Worker(`/INTERNATE/moteurs/python.js`,{type:`module`}),g.onerror=()=>{P(),O.textContent=`Python n’a pas pu démarrer dans ce navigateur.`}),g.onmessage=({data:e})=>{e.t===`panne`?(P(),O.textContent=`Python n’a pas pu démarrer. Recharge la page.`):e.t===`debut`?(O.textContent=``,_=setTimeout(()=>{P(),O.textContent=`Arrêté après 10 secondes : ta boucle ne s’arrête jamais ?`,O.classList.add(`rate`)},1e4)):e.t===`trace`?(clearTimeout(_),F(!1),v=JSON.parse(e.r),L()):e.t===`fin`&&(clearTimeout(_),F(!1),O.textContent=e.m||`Le programme n’a pas pu tourner.`,O.classList.add(`rate`))},g.postMessage({code:C.value,trace:!0})}function L(){let e=v.tortue.length>1;k.hidden=!e,S=e?`tortue`:`pas`,y=e||v.erreur?v.pas.length:0,V=0,e&&(b=!0,requestAnimationFrame(()=>H(0))),R(),K()}function R(){if(!v)return;let e=v.pas[Math.min(y,v.pas.length-1)],t=y>=v.pas.length;O.textContent=t?v.sortie+(v.erreur?`${v.sortie?`
`:``}${v.erreur.ligne?`Ligne ${v.erreur.ligne} : `:``}${v.erreur.type} : ${v.erreur.texte}`:``)||(v.tortue.length>1?``:`Programme terminé, rien n’a été affiché.`):v.sortie.slice(0,e?.[2]||0),O.classList.toggle(`rate`,t&&!!v.erreur);let i=t?v.erreur?.ligne:e?.[0];if(E.hidden=!i,E.classList.toggle(`rate`,t&&!!v.erreur),i){E.style.top=`${14+(i-1)*26}px`;let e=(i-1)*26;(e<D.scrollTop+20||e>D.scrollTop+D.clientHeight-60)&&(D.scrollTop=Math.max(0,e-D.clientHeight/2))}let a=v.pas[Math.max(0,Math.min(y,v.pas.length)-1)];n(M,e?Object.entries(e[1]).map(([e,t])=>r(`div`,{class:a&&y&&a[1][e]!==t?`neuf`:``},r(`b`,{},e),r(`code`,{},t))):null,e&&!Object.keys(e[1]).length?r(`p`,{class:`discret`},`Aucune variable pour l’instant.`):null,e?.[3]?r(`p`,{class:`discret`},`Dans la fonction ${e[3]}`):null),z.textContent=t?`Fin du programme`:`Étape ${y+1} sur ${v.pas.length}`,B.max=v.pas.length,B.value=y}let z=r(`p`,{class:`discret`}),B=r(`input`,{type:`range`,min:0,"aria-label":`Étape`,oninput:()=>{b=!1,y=Number(B.value),R()}}),V=0;function H(e){let t=k.clientWidth,n=k.clientHeight;if(!t)return;let r=Math.min(2,devicePixelRatio||1);k.width=t*r,k.height=n*r;let i=k.getContext(`2d`),a=v.tortue,o=a.map(e=>e[0]),s=a.map(e=>e[1]),c=Math.min(2.5,(t-50)/Math.max(1,Math.max(...o)-Math.min(...o)),(n-50)/Math.max(1,Math.max(...s)-Math.min(...s))),l=(Math.max(...o)+Math.min(...o))/2,u=(Math.max(...s)+Math.min(...s))/2;i.scale(r,r),i.lineCap=`round`;let d=e=>t/2+(e[0]-l)*c,f=e=>n/2-(e[1]-u)*c,p=[];for(let t=1;t<=e&&t<a.length;t++){let e=a[t];if(e[6]===1&&(p=[a[t-1]]),p.length&&p.push(e),e[6]===2){i.fillStyle=e[7]||e[3],i.beginPath();for(let e of p)i.lineTo(d(e),f(e));i.fill(),p=[]}e[2]&&(i.strokeStyle=e[3],i.lineWidth=Math.max(.8,e[4]*c),i.beginPath(),i.moveTo(d(a[t-1]),f(a[t-1])),i.lineTo(d(e),f(e)),i.stroke()),e[6]===3&&(i.fillStyle=e[3],i.beginPath(),i.arc(d(e),f(e),e[7]*c/2,0,7),i.fill()),e[6]===4&&(i.fillStyle=e[3],i.font=`600 14px sans-serif`,i.fillText(e[7],d(e),f(e)))}let m=a[Math.min(e,a.length-1)];i.save(),i.translate(d(m),f(m)),i.rotate(-m[5]*Math.PI/180),i.fillStyle=`#3ecf7f`,i.beginPath(),i.moveTo(13,0),i.lineTo(-8,8),i.lineTo(-4,0),i.lineTo(-8,-8),i.fill(),i.restore()}let U=0;c(A,e=>{b&&v&&(S===`tortue`?(V=Math.min(v.tortue.length,V+Math.max(1,v.tortue.length*e/5)),H(Math.floor(V)),V>=v.tortue.length&&(b=!1,K())):(U+=e*x,U>=1&&(U=0,y<v.pas.length?(y+=1,R()):(b=!1,K()))))});let W=i(`Lancer`,I,`play`,`plein lg`),G=e=>{b=!1,y=Math.max(0,Math.min(v.pas.length,y+e)),R()};function K(){let o=v?.erreur;n(j,r(`div`,{class:`rang`},W,v&&S===`tortue`?i(`Redessiner`,()=>{V=0,b=!0},`reset`):null),o?r(`div`,{class:`alerte err`},t(`warn`),r(`div`,{},r(`strong`,{},o.ligne?`Erreur ligne ${o.ligne}`:`Erreur`),r(`p`,{},d[o.type]||o.texte))):null,v&&S===`pas`&&v.pas.length?s(`Pas à pas`,z,B,r(`div`,{class:`rang`},r(`button`,{class:`ico`,type:`button`,"aria-label":`Étape précédente`,onclick:()=>G(-1)},t(`left`)),i(b?`Pause`:`Regarder`,()=>{y>=v.pas.length&&(y=0),b=!b,K(),R()},b?`pause`:`play`,`sm`),r(`button`,{class:`ico`,type:`button`,"aria-label":`Étape suivante`,onclick:()=>G(1)},t(`right`))),a(`Vitesse`,{min:1,max:20,val:x},e=>{x=e}),r(`h2`,{style:`margin-top:8px`},`Les variables`),M,v.coupe?r(`p`,{class:`discret petit`},`Programme long : seules les 1 500 premières étapes sont montrées.`):null):null,s(`Exemples`,l(Object.keys(u).map(e=>[e,e]),``,t=>{if(C.value.trim()&&!Object.values(u).includes(C.value)){let t=C.value;e(`Exemple chargé.`,`info`,{label:`Reprendre mon code`,fn:()=>{C.value=t,C.dispatchEvent(new Event(`input`))}})}C.value=u[t],C.dispatchEvent(new Event(`input`)),k.hidden=!0,I()},`Exemples`)),r(`p`,{class:`discret petit`},`Ctrl + Entrée lance le programme. Échap sort de l’éditeur.`))}addEventListener(`resize`,()=>{k.isConnected&&!k.hidden&&H(Math.floor(V))}),o(f,{scene:A,panneau:[j]}),K(),N()}export{m as default};