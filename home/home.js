{
const $=s=>document.querySelector(s),corpo=$('#corpo'),scta=$('#scta'),testa=$('header');
function scorri(){
 const fineCorpo=corpo.offsetTop+corpo.offsetHeight;
 // intestazione chiara sulle sezioni chiare; pulsante fisso (telefono) solo dove non ci sono già altri pulsanti
 testa.classList.toggle('solid',scrollY>fineCorpo-70);
 scta.classList.toggle('hide',scrollY+innerHeight<fineCorpo+260);
}
addEventListener('scroll',scorri,{passive:true});addEventListener('resize',scorri);scorri();
}

// giostra delle recensioni e frecce delle locandine
{
const g=document.getElementById('giostra'),fermo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const centro=c=>c.offsetLeft+c.offsetWidth/2-g.clientWidth/2;
let attesa=0;
function gira(){attesa=0;for(const c of g.children){
 const d=Math.max(-2,Math.min(2,(centro(c)-g.scrollLeft)/c.offsetWidth)),a=Math.abs(d);
 c.style.transform=`translateY(${a*10}px) scale(${1-a*.12}) rotateY(${fermo?0:-d*14}deg)`;
 c.style.zIndex=10-Math.round(a*4);c.style.boxShadow=a<.4?'var(--su2)':'var(--su)';c.style.opacity=1-Math.max(0,a-.6)*.35}}
const chiedi=()=>{attesa||=requestAnimationFrame(gira)};
g.addEventListener('scroll',chiedi,{passive:true});
let largo=0;const posa=()=>{if(g.clientWidth!==largo){largo=g.clientWidth;g.scrollTo({left:centro(g.children[1]),behavior:'instant'})}gira()};
new ResizeObserver(posa).observe(g);
for(const b of document.querySelectorAll('.tasti button'))b.onclick=()=>{
 const x=document.getElementById(b.parentElement.dataset.per);
 x.scrollBy({left:b.dataset.s*(x.children[1].offsetLeft-x.children[0].offsetLeft),behavior:fermo?'instant':'smooth'})};
}

/* Zone e patologie del corpo 3D.
   t titolo · s frase per riconoscersi · d spiegazione · l quando si sente · q quando farsi vedere
   a articolo dedicato (g:1 = per ora un articolo generale che ne parla; senza "a" = da scrivere)
   m struttura che si accende · n nome mostrato sul modello · v vista {az angolo, h altezza inquadrata in mm, c centro} */
const RIP='Se dura da più di due settimane o ti fa saltare gli allenamenti.';
const ZONE={
collo:{t:'Collo',mid:1,c:[0,-55,1415],r:70,v:{az:150,h:430},p:{
 cervicale:{t:'Cervicale da computer',s:'Collo e spalle tesi dopo ore alla scrivania',d:'I muscoli tra collo e spalle restano contratti a lungo nella stessa posizione e diventano sensibili.',l:['Verso fine giornata, davanti allo schermo','Quando giri la testa','Tra il collo e la spalla, spesso da un lato'],q:RIP,a:'/blog/cervicale-da-computer-roma-eur.html',m:'cervicali',n:'Trapezio ed elevatore della scapola',v:{az:155,h:430,c:[-30,-30,1400]}},
 frusta:{t:'Colpo di frusta',s:'Dolore e rigidità dopo un tamponamento o una caduta',d:'Un movimento brusco della testa sovraccarica muscoli e articolazioni del collo.',l:['Nelle ore o nei giorni dopo il trauma','Quando muovi la testa','A volte con mal di testa'],q:'Nei primi giorni dopo il trauma, per recuperare bene il movimento.',a:'/blog/colpo-di-frusta-riabilitazione-roma.html',m:'frusta',n:'Muscoli del collo',v:{az:50,h:430}},
 cefalea:{t:'Cefalea cervicogenica',s:'Mal di testa che parte dal collo',d:'Il dolore nasce dalla parte alta del collo e sale verso la testa, di solito da un solo lato.',l:['Dalla nuca verso la fronte o l’occhio','Quando tieni il collo fermo a lungo','Se premi sotto la nuca'],q:'Se il mal di testa torna spesso.',a:'/blog/cefalea-cervicogenica-mal-di-testa-collo.html',m:'suboccipitali',n:'Muscoli suboccipitali',v:{az:160,h:330,c:[0,-30,1450]}},
 brachiale:{t:'Cervicobrachialgia',s:'Dolore che scende dal collo al braccio',d:'Una radice nervosa del collo è irritata e il dolore corre lungo il braccio.',l:['Dal collo fino al braccio o alle dita','Con formicolio o intorpidimento','In alcune posizioni della testa'],q:'Presto, se il dolore scende sotto il gomito. Subito, se perdi forza nella mano.',a:'/blog/ernia-cervicale-dolore-braccio.html',m:'brachiale',n:'Decorso del nervo',v:{az:18,h:860,c:[-120,-80,1130]}}}},
spalla:{t:'Spalla',c:[-160,-75,1310],r:75,v:{az:35,h:520},p:{
 cuffia:{t:'Tendinite della cuffia dei rotatori',s:'Fa male quando alzi il braccio di lato',d:'I tendini che tengono centrata la spalla sono irritati o sovraccarichi. Il più coinvolto è di solito il sovraspinato.',l:['A metà salita, quando alzi il braccio','Nelle spinte sopra la testa','Di notte, se dormi su quel lato'],q:RIP+' Subito, se dopo un trauma non alzi più il braccio.',a:'/blog/tendinite-cuffia-dei-rotatori.html',m:'cuffia',n:'Cuffia dei rotatori',v:{az:150,h:520}},
 congelata:{t:'Spalla congelata',s:'La spalla si blocca sempre di più',d:'La capsula che avvolge l’articolazione si irrigidisce e il movimento si riduce in tutte le direzioni.',l:['Quando ruoti il braccio verso l’esterno','Quando ti vesti o allacci il reggiseno','Di notte, soprattutto all’inizio'],q:'Appena noti che il movimento si riduce di settimana in settimana.',a:'/blog/spalla-congelata-capsulite-adesiva.html',m:'capsula',n:'Capsula articolare'},
 bicipite:{t:'Tendinopatia del capo lungo del bicipite',s:'Dolore davanti alla spalla',d:'Il tendine del bicipite passa davanti alla spalla e può irritarsi con i carichi ripetuti.',l:['Davanti alla spalla','In trazioni, curl e panca','Quando porti il braccio indietro'],q:RIP,a:'/blog/tendinite-bicipite-spalla.html',m:'bicipite',n:'Capo lungo del bicipite',v:{az:15,h:560,c:[-175,-80,1220]}},
 instabile:{t:'Instabilità di spalla',s:'La senti scappare, o è già uscita',d:'La testa dell’omero non resta ben centrata, spesso dopo una lussazione.',l:['Con il braccio in alto e ruotato in fuori','Nei lanci e nei contrasti','Come paura che la spalla esca'],q:'Dopo una lussazione, sempre. Oppure se la senti cedere più di una volta.',a:'/blog/lussazione-spalla-riabilitazione.html',m:'glenoide',n:'Cercine glenoideo',v:{az:20,h:380}}}},
dorso:{t:'Dorso',mid:1,c:[0,15,1210],r:75,alt:[[-85,0,1220],[85,0,1220]],v:{az:200,h:640,c:[0,-40,1240]},p:{
 dorsalgia:{t:'Dorsalgia',s:'Dolore tra le scapole',d:'I muscoli tra colonna e scapole si affaticano e la parte alta della schiena si muove poco.',l:['Dopo ore seduto','Nelle rotazioni del busto','Nei tiri, se il dorso è rigido'],q:RIP,a:'/blog/dolore-tra-le-scapole.html',m:'dorsali',n:'Romboidi e trapezio',v:{az:195,h:520,c:[0,-30,1280]}}}},
lombare:{t:'Zona lombare',mid:1,c:[0,0,965],r:90,v:{az:200,h:560,c:[0,-40,950]},p:{
 scrivania:{t:'Mal di schiena da scrivania',s:'Peggiora stando seduto, migliora se ti muovi',d:'Stare a lungo nella stessa posizione rende sensibili i muscoli e le articolazioni della schiena.',l:['Dopo ore seduto','Quando ti alzi dalla sedia','In basso, da un lato o a fascia'],q:RIP,a:'/blog/mal-di-schiena-scrivania-roma-eur.html',m:'lombari',n:'Muscoli lombari',v:{az:195,h:760,c:[0,-30,1060]}},
 ernia:{t:'Ernia del disco lombare',s:'Schiena bloccata, a volte con dolore alla gamba',d:'Una parte del disco sporge oltre il suo bordo e può irritare una radice nervosa. Si trova spesso anche in chi non ha dolore.',l:['Quando ti pieghi in avanti','Quando tossisci o starnutisci','A volte lungo la gamba'],q:'Presto, se il dolore scende lungo la gamba o ti blocca.',a:'/blog/ernia-del-disco-lombare-cosa-fare.html',m:'disco',n:'Dischi L4-L5 e L5-S1',v:{az:215,h:330,c:[0,-60,930]}},
 sciatica:{t:'Sciatica',s:'Dolore che scende dal gluteo lungo la gamba',d:'Il nervo sciatico, o una delle sue radici, è irritato e il dolore segue il suo percorso.',l:['Dal gluteo alla coscia, anche fino al piede','Quando stai seduto a lungo','Con formicolio o bruciore'],q:'Presto, se scende sotto il ginocchio. Subito, se perdi forza nel piede.',a:'/blog/sciatica-dolore-lungo-la-gamba.html',m:'sciatico',n:'Nervo sciatico',v:{az:200,h:1000,c:[-60,-40,600]}},
 sacroiliaca:{t:'Dolore sacroiliaco',s:'Da un lato, in basso, vicino al gluteo',d:'L’articolazione tra sacro e bacino è irritata. È comune dopo una gravidanza o con carichi su una gamba sola.',l:['In un punto preciso, da un lato','Quando ti giri nel letto','Su una gamba sola'],q:RIP,a:'/blog/dolore-sacroiliaco.html',m:'sacroiliaca',n:'Articolazione sacroiliaca',v:{az:195,h:360,c:[-35,-40,890]}}}},
gomito:{t:'Gomito',c:[-212,-70,1047],r:60,v:{az:25,h:380},p:{
 epicondilite:{t:'Epicondilite (gomito del tennista)',s:'Dolore all’esterno del gomito quando stringi',d:'I tendini che estendono il polso sono sovraccarichi nel punto in cui si attaccano al gomito.',l:['Quando stringi la mano o sollevi una bottiglia','Nelle trazioni e con il bilanciere','Se premi sull’osso esterno'],q:RIP,a:'/blog/epicondilite-gomito-del-tennista.html',m:'epicondilo',n:'Estensori del polso',v:{az:75,h:520,c:[-250,-80,960]}},
 epitrocleite:{t:'Epitrocleite (gomito del golfista)',s:'Dolore all’interno del gomito',d:'I tendini che flettono il polso sono sovraccarichi nel punto in cui si attaccano al gomito.',l:['Quando fletti il polso contro resistenza','In trazioni, lanci e arrampicata','Se premi sull’osso interno'],q:RIP+' Prima, se senti formicolio ad anulare e mignolo.',a:'/blog/epitrocleite-gomito-del-golfista.html',m:'epitroclea',n:'Flessori del polso',v:{az:-10,h:520,c:[-225,-90,960]}}}},
polso:{t:'Polso e mano',c:[-260,-120,785],r:75,v:{az:10,h:360},p:{
 tunnel:{t:'Tunnel carpale',s:'Formicolio alle prime dita, spesso di notte',d:'Il nervo mediano è compresso mentre passa nel polso.',l:['A pollice, indice e medio','Di notte o al risveglio','Con telefono, volante o bicicletta'],q:'Se il formicolio torna spesso. Presto, se perdi forza nel pollice o ti cadono gli oggetti.',a:'/blog/tunnel-carpale-formicolio-mani.html',m:'mediano',n:'Nervo mediano',v:{az:5,h:420,c:[-245,-120,850]}},
 dequervain:{t:'Tendinite di De Quervain',s:'Dolore alla base del pollice',d:'I tendini che muovono il pollice sono irritati dove passano sul lato del polso.',l:['Quando apri un barattolo','Quando prendi in braccio un bambino','Se chiudi il pollice nel pugno'],q:RIP,a:'/blog/tendinite-de-quervain-pollice.html',m:'dequervain',n:'Tendini del pollice',v:{az:60,h:380,c:[-265,-110,840]}}}},
anca:{t:'Anca',c:[-130,-90,810],r:65,v:{az:40,h:460},p:{
 borsite:{t:'Borsite trocanterica',s:'Dolore sul fianco, anche a letto',d:'La zona sul lato dell’anca, tra osso e tendini dei glutei, è irritata dal carico o dalla pressione.',l:['Quando dormi su quel lato','Quando sali le scale','Se premi sull’osso laterale'],q:RIP,a:'/blog/borsite-trocanterica-dolore-anca-laterale.html',m:'borsa',n:'Borsa trocanterica',v:{az:65,h:360}},
 conflitto:{t:'Conflitto femoro-acetabolare',s:'Pizzica davanti nello squat profondo',d:'Il femore e il bordo del bacino si toccano prima del dovuto quando l’anca è molto piegata.',l:['In fondo allo squat','Quando accavalli le gambe','Dopo essere stato seduto a lungo'],q:RIP,a:'/blog/conflitto-femoro-acetabolare.html',m:'labbro',n:'Bordo dell’acetabolo',v:{az:35,h:320,c:[-90,-85,810]}},
 coxartrosi:{t:'Artrosi dell’anca',s:'Rigidità al mattino, fatica a mettere le scarpe',d:'La cartilagine dell’anca si riduce e l’articolazione diventa più rigida.',l:['All’inguine o sul davanti della coscia','Nei primi passi del mattino','Quando ti pieghi per allacciare le scarpe'],q:'Quando il dolore limita camminata, scale o sonno.',a:'/blog/artrosi-anca-esercizi.html',m:'cartanca',n:'Testa del femore',v:{az:20,h:320,c:[-90,-85,810]}}}},
inguine:{t:'Inguine',c:[-45,-125,785],r:48,v:{az:12,h:460},p:{
 pubalgia:{t:'Pubalgia',s:'Dolore all’inguine quando calci o cambi direzione',d:'La zona del pube, dove si attaccano adduttori e addominali, è sovraccarica.',l:['Nei cambi di direzione e nei calci','Quando stringi le gambe','Il giorno dopo la partita'],q:RIP,a:'/blog/pubalgia-dolore-inguine-calcio.html',m:'pube',n:'Pube e adduttore lungo',v:{az:8,h:480,c:[-45,-120,720]}},
 adduttori:{t:'Lesione degli adduttori',s:'Una fitta improvvisa all’interno coscia',d:'Alcune fibre dei muscoli interni della coscia si sono strappate, di solito in uno scatto o in un allungo.',l:['Subito, durante il gesto','Quando stringi o apri le gambe','A volte con un livido nei giorni dopo'],q:'Nei primi giorni, per capire l’entità e impostare il rientro.',a:'/blog/stiramento-adduttori-calcio.html',m:'adduttori',n:'Adduttori',v:{az:-5,h:620,c:[-55,-100,650]}}}},
gluteo:{t:'Gluteo',c:[-75,15,820],r:75,v:{az:170,h:480},p:{
 piriforme:{t:'Sindrome del piriforme',s:'Dolore profondo nel gluteo da seduto',d:'Un muscolo profondo del gluteo è irritato e può dare fastidio al nervo sciatico, che gli passa accanto.',l:['Quando stai seduto a lungo','Quando corri in salita','A volte lungo la coscia'],q:RIP,a:'/blog/sindrome-del-piriforme.html',m:'piriforme',n:'Piriforme',v:{az:190,h:360,c:[-70,-30,850]}},
 sciatica:{rif:'lombare'}}},
coscia:{t:'Coscia',c:[-98,-100,600],r:115,v:{az:25,h:700},p:{
 ischio:{t:'Stiramento dei flessori',s:'Una fitta dietro la coscia durante uno scatto',d:'Alcune fibre dei muscoli posteriori della coscia si sono strappate, di solito in velocità.',l:['All’improvviso, nello sprint','Quando ti pieghi a gamba tesa','Quando riprovi ad allungare il passo'],q:'Nei primi giorni. Subito, se hai sentito uno schiocco e non riesci a camminare.',a:'/blog/stiramento-ischiocrurali-sprint.html',m:'ischio',n:'Ischiocrurali',v:{az:165,h:700,c:[-80,-60,540]}},
 quadricipite:{t:'Lesione del quadricipite',s:'Una fitta davanti alla coscia, calciando o scattando',d:'Alcune fibre del muscolo davanti alla coscia si sono strappate. Il più colpito è il retto femorale.',l:['Quando calci o parti','Quando pieghi molto il ginocchio','Nel salire le scale'],q:'Nei primi giorni, per capire l’entità e impostare il rientro.',a:'/blog/lesione-quadricipite-retto-femorale.html',m:'quadricipite',n:'Retto femorale',v:{az:15,h:760}}}},
ginocchio:{t:'Ginocchio',c:[-85,-85,380],r:75,v:{az:22,h:520},p:{
 rotula:{t:'Dolore alla rotula',s:'Davanti al ginocchio, su scale e squat',d:'Un dolore attorno o dietro la rotula, legato al carico. È comune in chi corre, salta o fa squat.',l:['Quando sali o scendi le scale','Nello squat, più scendi più aumenta','Dopo che sei stato seduto a lungo'],q:RIP,a:'/blog/dolore-rotula-condropatia-rotulea.html',m:'rotula',n:'Rotula'},
 menisco:{t:'Lesione del menisco',s:'Di lato, quando ruoti o ti accovacci',d:'I menischi sono due cuscinetti tra femore e tibia. Possono lesionarsi con una torsione o consumarsi nel tempo.',l:['Sul lato interno o esterno','Quando ruoti con il piede a terra','In fondo allo squat'],q:RIP+' Subito, se il ginocchio si blocca e non si distende.',a:'/blog/lesione-menisco-senza-intervento.html',m:'menisco',n:'Menischi',v:{az:15,h:300,c:[-72,-85,375]}},
 tendrot:{t:'Tendinopatia rotulea',s:'Appena sotto la rotula, quando salti',d:'Il tendine tra rotula e tibia è sovraccarico. È tipica di chi salta e scatta molto.',l:['Nei salti e negli atterraggi','A inizio allenamento, poi si attenua','Il giorno dopo, sulle scale'],q:RIP,a:'/blog/tendinopatia-rotulea-ginocchio-del-saltatore.html',m:'tendrot',n:'Tendine rotuleo',v:{az:18,h:360,c:[-85,-95,355]}},
 bandelletta:{t:'Bandelletta ileotibiale',s:'Sul lato esterno, mentre corri',d:'La fascia che scende sul lato della coscia irrita la zona esterna del ginocchio.',l:['Dopo qualche chilometro, sempre allo stesso punto','In discesa','Sul lato esterno del ginocchio'],q:RIP,a:'/blog/sindrome-bandelletta-ileotibiale.html',m:'bandelletta',n:'Bandelletta ileotibiale',v:{az:55,h:840,c:[-110,-90,610]}},
 crociato:{t:'Lesione del crociato anteriore',s:'Dopo una torsione, il ginocchio cede',d:'Il legamento al centro del ginocchio, che ferma la tibia quando ruoti, si è rotto del tutto o in parte.',l:['Uno schiocco durante una torsione o un atterraggio','Gonfiore nelle ore dopo','Il ginocchio cede nei cambi di direzione'],q:'Subito dopo l’infortunio. La fisioterapia serve sia prima di un’operazione, sia se non ti operi.',a:'/blog/lesione-crociato-anteriore.html',m:'crociato',n:'Crociato anteriore',v:{az:12,h:260,c:[-76,-85,378]}},
 artrosi:{t:'Artrosi del ginocchio',s:'Rigidità al mattino, fastidio se cammini a lungo',d:'La cartilagine si riduce e l’articolazione diventa più rigida e sensibile al carico.',l:['Nei primi passi del mattino','Quando cammini a lungo o fai le scale','Con gonfiore dopo gli sforzi'],q:'Quando il dolore ti fa ridurre camminate, scale o sport.',a:'/blog/artrosi-ginocchio-esercizi.html',m:'cartginocchio',n:'Superfici articolari',v:{az:18,h:340}}}},
gamba:{t:'Gamba',c:[-85,-70,210],r:110,v:{az:20,h:620},p:{
 periostite:{t:'Periostite tibiale',s:'Lungo l’osso interno, quando corri',d:'La zona dove i muscoli si attaccano alla tibia è sovraccarica, spesso per un aumento troppo rapido della corsa.',l:['A inizio corsa e il giorno dopo','Lungo il bordo interno della tibia, per diversi centimetri','Sulle superfici dure'],q:RIP+' Prima, se fa male in un punto solo e anche a riposo.',a:'/blog/periostite-tibiale-runner.html',m:'periostite',n:'Bordo interno della tibia',v:{az:-40,h:460,c:[-75,-75,150]}},
 stress:{t:'Frattura da stress della tibia',s:'Un punto preciso, che fa male anche a riposo',d:'Una piccola lesione dell’osso causata da carichi ripetuti senza abbastanza recupero.',l:['In un punto solo, se premi','Sempre prima, durante la corsa','Anche di notte o a riposo'],q:'Subito, e intanto smetti di correre.',a:'/blog/frattura-da-stress-tibia.html',m:'tibia',n:'Tibia',v:{az:5,h:460,c:[-82,-85,180]}},
 polpaccio:{t:'Stiramento del polpaccio',s:'Come una sassata dietro la gamba',d:'Alcune fibre del polpaccio si sono strappate, di solito in uno scatto.',l:['All’improvviso, alla partenza','Quando ti alzi sulle punte','Nei primi passi'],q:'Nei primi giorni, per capire l’entità e impostare il rientro.',a:'/blog/strappo-polpaccio.html',m:'polpaccio',n:'Gastrocnemio',v:{az:165,h:600,c:[-75,-60,270]}}}},
caviglia:{t:'Caviglia',c:[-85,-65,5],r:48,v:{az:40,h:340},p:{
 distorsione:{t:'Distorsione di caviglia',s:'La storta: gonfiore e dolore all’esterno',d:'I legamenti sul lato esterno sono stati stirati o strappati quando il piede è girato verso l’interno.',l:['Sotto e davanti al malleolo esterno','Quando appoggi il piede','Sui terreni irregolari, come instabilità'],q:'Nei primi giorni, per ripartire bene. Anche se la caviglia cede ancora dopo mesi.',a:'/blog/distorsione-caviglia-cosa-fare.html',m:'legcaviglia',n:'Legamenti esterni',v:{az:75,h:260,c:[-90,-75,-20]}},
 achille:{t:'Tendinopatia dell’Achille',s:'Rigidità dietro la caviglia nei primi passi',d:'Il tendine tra polpaccio e tallone è sovraccarico, spesso per un cambio nei carichi di corsa.',l:['Nei primi passi del mattino','A inizio corsa, poi si attenua','Se stringi il tendine tra le dita'],q:RIP+' Subito, se hai sentito uno schiocco e non riesci ad alzarti sulla punta.',a:'/blog/tendine-achille-runner-roma.html',m:'achille',n:'Tendine d’Achille',v:{az:155,h:380,c:[-75,-55,40]}}}},
piede:{t:'Piede',c:[-108,-135,-48],r:62,alt:[[-76,-45,-60]],v:{az:55,h:360,c:[-95,-105,-35]},p:{
 fascite:{t:'Fascite plantare',s:'Dolore sotto il tallone nei primi passi',d:'La fascia che sostiene la pianta del piede è sovraccarica vicino al tallone.',l:['Appena scendi dal letto','Dopo essere stato seduto','Sotto il tallone, verso l’interno'],q:RIP,a:'/blog/fascite-plantare-dolore-tallone.html',m:'fascia',n:'Fascia plantare',v:{az:-50,h:280,el:-.55,c:[-92,-110,-50]}},
 morton:{t:'Neuroma di Morton',s:'Bruciore tra le dita, con le scarpe strette',d:'Un nervo tra le ossa dell’avampiede è irritato e ispessito, di solito tra terzo e quarto dito.',l:['Con scarpe strette o con il tacco','Come camminare su un sassolino','Passa se togli la scarpa'],q:RIP,a:'/blog/neuroma-di-morton-dolore-avampiede.html',m:'morton',n:'Nervo tra terzo e quarto dito',v:{az:20,h:260,el:.75,c:[-115,-140,-50]}}}},
addome:{t:'Pancia',mid:1,fuori:1,c:[0,-190,1010],r:85,v:{az:0,h:640},nota:'Per un dolore alla pancia parla prima con il tuo medico: di solito non è un problema da fisioterapista.',p:{}}
};

/* Posizione dei punti nel fotogramma (0-1), calcolata da Blender: [destra, sinistra] */
const PUNTI_STATUA={"orizzontale":{"ritaglio":[0.14406249999999995,0.05777777777777776,0.31250000000000006,0.8844444444444445],"davanti":{"collo":[[0.2934,0.2252],[0.2934,0.2252]],"spalla":[[0.2552,0.2765],[0.3291,0.2654]],"dorso":[[0.3013,0.3185],[0.3013,0.3185]],"lombare":[[0.2992,0.4243],[0.2992,0.4243]],"gomito":[[0.243,0.3897],[0.3555,0.3744]],"polso":[[0.2313,0.4993],[0.3521,0.4825]],"anca":[[0.2589,0.489],[0.3218,0.4938]],"inguine":[[0.2755,0.5014],[0.2986,0.505]],"gluteo":[[0.2805,0.4855],[0.3127,0.494]],"coscia":[[0.2635,0.5823],[0.3204,0.5846]],"ginocchio":[[0.2675,0.6809],[0.3242,0.6834]],"gamba":[[0.2727,0.7555],[0.3267,0.7608]],"caviglia":[[0.2775,0.8452],[0.3297,0.8532]],"piede":[[0.2638,0.8712],[0.3382,0.8807]],"addome":[[0.2848,0.3998],[0.2848,0.3998]]},"dietro":{"collo":[[0.3073,0.2233],[0.3073,0.2233]],"spalla":[[0.3462,0.2728],[0.272,0.2692]],"dorso":[[0.2993,0.3151],[0.2993,0.3151]],"lombare":[[0.3014,0.4234],[0.3014,0.4234]],"gomito":[[0.3594,0.3862],[0.2463,0.377]],"polso":[[0.3699,0.4993],[0.2512,0.4834]],"anca":[[0.3417,0.489],[0.2791,0.4939]],"inguine":[[0.3247,0.5014],[0.302,0.5049]],"gluteo":[[0.3206,0.4852],[0.2877,0.4939]],"coscia":[[0.3369,0.5817],[0.2809,0.582]],"ginocchio":[[0.3329,0.6797],[0.2774,0.6759]],"gamba":[[0.3279,0.7553],[0.2749,0.7512]],"caviglia":[[0.3232,0.8463],[0.2719,0.8408]],"piede":[[0.3365,0.8679],[0.2644,0.8612]],"addome":[[0.3153,0.4031],[0.3153,0.4031]]},"mm":2250,"rapporto":1.7777777777777777,"asse":0.3003125,"corpo":[0.11699999999999999,0.895]},"verticale":{"ritaglio":[0.05555555555555558,0.10199999999999998,0.8888888888888888,0.796],"davanti":{"collo":[[0.4804,0.2526],[0.4804,0.2526]],"spalla":[[0.3717,0.2987],[0.5817,0.2891]],"dorso":[[0.5028,0.3365],[0.5028,0.3365]],"lombare":[[0.4969,0.4318],[0.4969,0.4318]],"gomito":[[0.3368,0.4006],[0.6568,0.3871]],"polso":[[0.3035,0.4994],[0.6469,0.4843]],"anca":[[0.3822,0.4901],[0.5611,0.4945]],"inguine":[[0.4296,0.5013],[0.4952,0.5045]],"gluteo":[[0.4435,0.4869],[0.5354,0.4946]],"coscia":[[0.3952,0.574],[0.557,0.576]],"ginocchio":[[0.4066,0.6628],[0.5678,0.6647]],"gamba":[[0.4214,0.7299],[0.5748,0.7343]],"caviglia":[[0.4352,0.8107],[0.5835,0.8173]],"piede":[[0.3962,0.8339],[0.6073,0.8417]],"addome":[[0.456,0.41],[0.456,0.41]]},"dietro":{"collo":[[0.5197,0.2511],[0.5197,0.2511]],"spalla":[[0.6303,0.2957],[0.4195,0.2921]],"dorso":[[0.4971,0.3337],[0.4971,0.3337]],"lombare":[[0.5031,0.4311],[0.5031,0.4311]],"gomito":[[0.6679,0.3977],[0.3461,0.3892]],"polso":[[0.6978,0.4994],[0.3599,0.485]],"anca":[[0.6179,0.4901],[0.4398,0.4945]],"inguine":[[0.5694,0.5013],[0.5047,0.5044]],"gluteo":[[0.5575,0.4867],[0.4643,0.4945]],"coscia":[[0.6041,0.5736],[0.4446,0.5739]],"ginocchio":[[0.5928,0.6618],[0.4347,0.6587]],"gamba":[[0.5785,0.7298],[0.4276,0.7265]],"caviglia":[[0.565,0.8116],[0.4191,0.8072]],"piede":[[0.6029,0.8312],[0.3976,0.8259]],"addome":[[0.5426,0.4127],[0.5426,0.4127]]},"mm":2500,"rapporto":0.5625,"asse":0.5,"corpo":[0.1553,0.8554999999999999]}};

/* Sezione "Dove senti dolore?" con il corpo di pietra.
   Il video contiene: costruzione (0-6 s) · mezzo giro verso il retro (6-7,5 s) · mezzo giro verso il davanti (7,5-9 s).
   Quando il corpo è fermo, sopra il video c'è una foto più definita, che regge l'avvicinamento alle zone.
   Zone, testi e link stanno in patologie.js; la posizione dei punti in statua/punti.js (calcolata da Blender). */
(()=>{'use strict';
const scena=document.querySelector('.corpo3d.statua'),BASE=(scena.dataset.base||'')+'statua/',FERMO=6,DIETRO=7.5,FINE=9,MENU=4.7;
const intro=scena.querySelector('.intro');
intro.insertAdjacentHTML('beforebegin',`<div class="palco subito" id="palco"><video muted playsinline preload="none" aria-hidden="true" tabindex="-1"></video><img data-l="davanti" alt=""><img data-l="dietro" alt=""><i class="foco" id="foco"></i></div><div class="lente" id="lente"></div><div class="tocco" id="tocco"></div>`);
scena.insertAdjacentHTML('beforeend',`<div class="punti" id="punti" aria-hidden="true"></div><div class="eti" id="eti" aria-hidden="true"></div>
<div class="menu"><nav class="lista" id="lista" aria-label="Zone del corpo"><button class="chiudi" id="chiudi">Chiudi</button><p>Oppure scegli dalla lista</p><ul id="zl"></ul></nav></div>
<div class="giri seg" id="giri" role="group" aria-label="Lato del corpo"><button aria-pressed="true" data-r="">Davanti</button><button aria-pressed="false" data-r="1">Dietro</button></div>
<button class="apri" id="apri" aria-expanded="false" aria-controls="lista">Scegli la zona da una lista</button>
<div class="torna" id="torna" hidden><button class="btn v" id="tutto"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4L5 9l6 5"/></svg>Tutto il corpo</button></div>
<div class="lato seg" id="lato" role="group" aria-label="Lato del dolore" hidden><button data-l="dx">Destra</button><button data-l="sx">Sinistra</button></div>
<section class="pan" id="pan" aria-live="polite" hidden></section>`);
const $=s=>document.getElementById(s),palco=$('palco'),vid=palco.querySelector('video'),foto={0:palco.querySelector('[data-l=davanti]'),1:palco.querySelector('[data-l=dietro]')},tocco=$('tocco'),pan=$('pan'),eti=$('eti'),foco=$('foco'),lente=$('lente');
scena.querySelector('.menu').prepend(intro);
const fermo=matchMedia('(prefers-reduced-motion:reduce)').matches,stretto=matchMedia('(max-width:900px)');
let F=null,vert=null,retro=0,zona=null,lato='dx',pat=null,su=null,B=null,V=null;
let fase='attesa'; // attesa → entra → fermo ⇄ gira

/* ---------- file: orizzontale per computer, verticale per telefono ---------- */
let pronto=null,turno=0,suf='';
function qualita(n){ // pixel reali occupati dal video in altezza
 const H=scena.clientHeight,m=stretto.matches,[t,b]=F.corpo,px=Math.max(220,H-(m?124+136:92+80))/(b-t)*(devicePixelRatio||1),c=navigator.connection,lento=c&&(c.saveData||/2g|3g/.test(c.effectiveType||''));
 suf=!lento&&px>(n==='verticale'?1500:1250)?'-4k':'';
}
function carica(){
 const v=innerWidth<innerHeight;if(v===vert)return pronto;vert=v;const n=v?'verticale':'orizzontale',io=++turno;F=PUNTI_STATUA[n];qualita(n);
 for(const r of[0,1]){const f=foto[r],[x,y,w,h]=F.ritaglio;f.classList.remove('on');Object.assign(f.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'});f.src=BASE+(r?'dietro':'davanti')+'-'+n+'.webp'}
 // il file intero in memoria: il salto fra i due mezzi giri è immediato anche su iPhone
 const file=x=>fetch(BASE+'costruzione-'+n+x+'.mp4');pronto=file(suf).then(r=>r.ok||!suf?r:file('')).then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(b=>new Promise((ok,no)=>{if(io!==turno)return;if(vid.src)URL.revokeObjectURL(vid.src);vid.onloadeddata=()=>ok(true);vid.onerror=no;vid.src=URL.createObjectURL(b);vid.preload='auto';vid.load()})).catch(e=>{console.warn('video del corpo non disponibile',e);return false});
 return pronto;
}
async function mostraFoto(){const r=retro,f=foto[r],io=turno;try{await f.decode()}catch(_){}if(fase==='fermo'&&r===retro&&io===turno){foto[1-r].classList.remove('on');f.classList.add('on')}}
const salta=t=>new Promise(ok=>{if(Math.abs(vid.currentTime-t)<.02)return ok();const f=()=>{clearTimeout(k);vid.removeEventListener('seeked',f);ok()},k=setTimeout(f,900);vid.addEventListener('seeked',f);vid.currentTime=t});
let corsa=0;
async function tratto(da,a,vel,passo){ // riproduce un pezzo di video e si ferma esattamente sul fotogramma finale
 const io=++corsa;await salta(da);if(io!==corsa)return false;for(const f of Object.values(foto))f.classList.remove('on');vid.playbackRate=vel;
 try{await vid.play()}catch(_){return io===corsa}
 return new Promise(ok=>{let t0=performance.now(),ul=vid.currentTime;const f=t=>{if(io!==corsa)return ok(false);if(vid.currentTime!==ul){ul=vid.currentTime;t0=t}passo&&passo(ul);if(ul>=a-.02||vid.ended||t-t0>4000){vid.pause();if(ul>a)vid.currentTime=a;return ok(true)}requestAnimationFrame(f)};requestAnimationFrame(f)})}

/* ---------- "Tutto il corpo": sotto l'angolo in basso a sinistra della scheda ---------- */
function sottoScheda(){if(pan.hidden||stretto.matches){$('torna').style.cssText='';return}$('torna').style.cssText=`left:${pan.offsetLeft}px;top:${pan.offsetTop+pan.offsetHeight+12}px`}
new ResizeObserver(sottoScheda).observe(pan);

/* ---------- inquadratura ---------- */
const area=()=>{const W=scena.clientWidth,H=scena.clientHeight;if(pan.hidden)return{w:W,t:0,b:H};return stretto.matches?{w:W,t:116,b:pan.offsetTop}:{w:W-pan.offsetWidth-40,t:0,b:H}};
const scheda=()=>{const p=ZONE[zona].p[pat];return p.rif?ZONE[p.rif].p[pat]:p};
const punto=(z,l,r=retro)=>F[r?'dietro':'davanti'][z][l==='sx'&&!ZONE[z].mid?1:0];
const serveRetro=()=>Math.abs(ZONE[zona].v.az)>100?1:0;
function misura(){ // il corpo intero sta fra la testata e i comandi
 const W=scena.clientWidth,H=scena.clientHeight,m=stretto.matches,alto=m?124:92,basso=m?136:80,[t,b]=F.corpo,h=Math.min(Math.max(220,H-alto-basso)/(b-t),W*.94/(770/F.mm)),w=h*F.rapporto,cx=m?.5:.31;
 B={w,h,x:W*cx-F.asse*w,y:alto+(H-alto-basso)/2-(t+b)/2*h};palco.style.width=w+'px';palco.style.height=h+'px';scena.style.setProperty('--cx',cx*100+'%');
}
function vista(){
 if(!zona)return{k:1,x:B.x,y:B.y};
 const z=ZONE[zona],a=area(),H=a.b-a.t,mm=Math.max(stretto.matches?620:760,z.v.h*1.35),k=Math.max(1,Math.min(F.mm/mm*H,F.mm/mm*a.w*1.3)/B.h),[u,v]=punto(zona,lato);
 return{k,x:a.w/2-u*B.w*k,y:(a.t+a.b)/2-v*B.h*k};
}
function vai(subito){
 if(!F)return;palco.classList.toggle('subito',!!subito||fermo);V=vista();palco.style.transform=`translate(${V.x}px,${V.y}px) scale(${V.k})`;
 if(zona){const[u,v]=punto(zona,lato);Object.assign(foco.style,{left:u*100+'%',top:v*100+'%',height:ZONE[zona].r*2.5/F.mm*100+'%'})}
 sottoScheda();primoPiano();sovrapponi();
}

/* ---------- primo piano con la struttura accesa: statua/strutture/<zona>-<problema>[-sx].webp ---------- */
let chiesta='';
function primoPiano(){
 if(!pat){chiesta='';lente.classList.remove('on');scena.classList.remove('dentro');return}
 const z=ZONE[zona].p[pat].rif||zona,doppia=ZONE[z].mid&&!LATERALI.includes(scheda().m),n=z+'-'+pat+(lato==='sx'&&!doppia?'-sx':''),a=area(),L=Math.max((a.b-a.t)*1.5,a.w*1.15);
 Object.assign(lente.style,{width:L+'px',height:L+'px',left:a.w/2-L/2+'px',top:(a.t+a.b)/2-L/2+'px'});
 if(n===chiesta)return;chiesta=n;const im=new Image;im.alt='';im.src=BASE+'strutture/'+n+'.webp';
 im.decode().then(()=>{if(chiesta!==n)return;const v=[...lente.children];lente.append(im);im.offsetWidth;im.classList.add('on');lente.classList.add('on');scena.classList.add('dentro');setTimeout(()=>v.forEach(x=>x.remove()),700)}).catch(()=>{if(chiesta===n){lente.classList.remove('on');scena.classList.remove('dentro')}});
}

/* ---------- punti ed etichette ---------- */
const PUNTI=[],SOLO={dorso:1,lombare:1,gluteo:1,inguine:0,anca:0};
for(const[k,z]of Object.entries(ZONE)){if(z.fuori)continue;for(const l of z.mid?['dx']:['dx','sx']){const e=document.createElement('i');$('punti').append(e);PUNTI.push({e,k,l})}}
const suSchermo=(z,l)=>{const[u,v]=punto(z,l);return[V.x+u*B.w*V.k,V.y+v*B.h*V.k]};
const visibile=p=>fase==='fermo'&&!zona&&(SOLO[p.k]===undefined||SOLO[p.k]===retro);
function posa(e,x,y){e.style.transform=`translate(${x}px,${y}px)`}
function sovrapponi(){
 for(const p of PUNTI){const on=visibile(p);p.e.classList.toggle('on',on);p.e.classList.toggle('su',on&&!!su&&su.z===p.k&&su.l===p.l);if(on)posa(p.e,...suSchermo(p.k,p.l))}
 foco.classList.toggle('on',!!zona&&fase==='fermo');
 let t='';const ok=fase==='fermo';if(zona&&pat)t='Struttura: '+scheda().n;else if(ok&&!zona&&su&&(SOLO[su.z]===undefined||SOLO[su.z]===retro))t=ZONE[su.z].t;
 eti.classList.toggle('on',!!t);if(!t)return;if(eti.textContent!==t)eti.textContent=t;const w=eti.offsetWidth,h=eti.offsetHeight;
 if(pat){const a=area();posa(eti,Math.max(12,Math.min(a.w-w-12,a.w/2-w/2)),a.b-h-(stretto.matches?10:28))}
 else{const[x,y]=suSchermo(su.z,su.l);posa(eti,x<scena.clientWidth*parseFloat(scena.style.getPropertyValue('--cx'))/100?Math.max(8,x-w-18):Math.min(scena.clientWidth-w-8,x+18),y-h/2)}
}
function lati(){$('giri').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===retro))}

/* ---------- movimento ---------- */
async function gira(r){ // mezzo giro fra davanti e dietro
 if(r===retro&&fase==='fermo')return;if(fase==='gira'&&r===retro)return;
 retro=r;su=null;lati();if(fermo||!vid.src){fase='fermo';ferma();mostraFoto();vai();return}
 fase='gira';vai();if(await tratto(r?FERMO:DIETRO,r?DIETRO:FINE,1.25)){fase='fermo';mostraFoto();vai()}
}
function arriva(){if(fase==='fermo')return;corsa++;vid.pause();fase='fermo';retro=0;scena.classList.add('aperto');ferma();mostraFoto();mostra(1)}
const ferma=()=>pronto.then(ok=>{if(ok&&fase==='fermo')vid.currentTime=retro?DIETRO:FERMO});
async function entra(){
 if(fase!=='attesa')return;fase='entra';vai(1);if(fermo){arriva();return}
 const io=corsa,ok=await pronto;if(fase!=='entra'||io!==corsa)return;if(!ok){arriva();return}
 if(await tratto(0,FERMO,1,t=>{if(t>MENU)scena.classList.add('aperto')})&&fase==='entra')arriva();
}

/* ---------- tocco ---------- */
function colpo(e){if(zona||fase!=='fermo')return null;const r=scena.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let d0=Math.max(30,B.h*.07),c=null;for(const p of PUNTI)if(visibile(p)){const q=suSchermo(p.k,p.l),d=Math.hypot(q[0]-x,q[1]-y);if(d<d0){d0=d;c={z:p.k,l:p.l}}}return c}
let tiene=null;
tocco.addEventListener('pointerdown',e=>{if(e.isPrimary)tiene={x:e.clientX,y:e.clientY}});
tocco.addEventListener('pointermove',e=>{if(tiene||e.pointerType!=='mouse')return;const c=colpo(e);if((c&&c.z+c.l)!==(su&&su.z+su.l)){su=c;tocco.classList.toggle('tocca',!!c);sovrapponi()}});
tocco.addEventListener('pointerup',e=>{const t=tiene;tiene=null;if(!t)return;const dx=e.clientX-t.x,dy=e.clientY-t.y;
 if(fase==='entra'){if(Math.hypot(dx,dy)<10)arriva();return}
 if($('lista').classList.contains('on')){$('apri').click();return}
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){if(!zona&&fase==='fermo')gira(1-retro);return}
 if(Math.hypot(dx,dy)>10)return;const c=colpo(e);if(c)apri(c.z,c.l);else if(zona)apri(null)});
tocco.addEventListener('pointercancel',()=>{tiene=null});tocco.addEventListener('pointerleave',()=>{if(su){su=null;sovrapponi()}});

/* ---------- pannello ---------- */
const FR='<svg width="20" height="20" fill="none" stroke="#a03f0c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4l6 6-6 6"/></svg>',IN='<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4L5 9l6 5"/></svg>',NOTA='<p class="nota">Serve a orientarti, non sostituisce una valutazione.</p>',PRE='<a class="btn CL" href="/booking.html">Prenota la prima visita</a>',LATERALI=['sciatico','brachiale','sacroiliaca'];
function apri(z,l=lato,p=null){const h=z?'#'+z+(l==='sx'?'-sx':'')+(p?'/'+p:''):'';if(location.hash!==h)history.pushState(null,'',h||location.pathname+location.search);mostra();
 if(z&&Math.abs(scena.getBoundingClientRect().top)>40)scena.scrollIntoView({behavior:fermo?'auto':'smooth'})}
function mostra(primo){
 scena.classList.add('aperto');
 const[a,p]=location.hash.slice(1).split('/'),k=a.replace(/-sx$/,'');zona=Object.hasOwn(ZONE,k)&&!ZONE[k].fuori?k:null;pat=zona&&p&&Object.hasOwn(ZONE[zona].p,p)?p:null;if(zona)lato=a.endsWith('-sx')?'sx':'dx';su=null;tocco.classList.remove('tocca');
 const Z=zona&&ZONE[zona];intro.hidden=!!zona;for(const i of['giri','apri','lista'])$(i).hidden=!!zona;$('lista').classList.remove('on');$('apri').setAttribute('aria-expanded',false);$('torna').hidden=!zona;$('lato').hidden=!zona||(Z.mid&&!(pat&&LATERALI.includes(scheda().m)));pan.hidden=!zona;
 $('lato').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lato));
 if(zona){
  if(!pat){const r=Object.entries(Z.p).map(([k,x])=>{if(x.rif)x=ZONE[x.rif].p[k];return`<li><button data-p="${k}"><span><strong>${x.t}</strong><small>${x.s}</small></span>${FR}</button></li>`}).join('');
   pan.innerHTML=`<h2 tabindex="-1">${Z.t}</h2>${Z.nota?`<p>${Z.nota}</p>`:`<p>${Object.keys(Z.p).length>1?'Quale somiglia di più al tuo dolore?':'Somiglia al tuo dolore?'}</p><ul class="rs">${r}</ul><p class="nota">Nessuno ti somiglia? Capita spesso: ne parliamo in visita.</p>`+NOTA}`}
  else{const x=scheda();pan.innerHTML=`<button class="ind" data-z>${IN}${Z.t}</button><h2 tabindex="-1">${x.t}</h2><p>${x.d}</p><h3>Di solito lo senti</h3><ul class="pt">${x.l.map(q=>`<li>${q}</li>`).join('')}</ul><h3>Quando farti vedere</h3><p>${x.q}</p><div class="cta">${x.a?`<a class="btn" href="${x.a}">Leggi l’articolo</a>`:''}${PRE.replace('CL',x.a?'v':'')}</div>${x.a?'':'<p class="nota">Articolo in preparazione.</p>'}${NOTA}`}
  pan.scrollTop=0;if(!primo)pan.querySelector('h2').focus({preventScroll:true})}
 const r=zona?serveRetro():retro;if(r!==retro)gira(r);else vai();
}
pan.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.p)apri(zona,lato,b.dataset.p);else if('z'in b.dataset)apri(zona,lato)});
$('zl').innerHTML=Object.entries(ZONE).filter(([,z])=>!z.fuori).map(([k,z],i)=>`<li style="--i:${i}"><button data-k="${k}">${z.t}</button></li>`).join('');
$('zl').addEventListener('click',e=>{const b=e.target.closest('button');if(b)apri(b.dataset.k,'dx')});
$('zl').addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&e.pointerType==='mouse'&&!zona){su={z:b.dataset.k,l:'dx'};sovrapponi()}});$('zl').addEventListener('pointerleave',()=>{su=null;sovrapponi()});
$('apri').onclick=()=>{const o=$('lista').classList.toggle('on');$('apri').setAttribute('aria-expanded',o);if(o)$('zl').querySelector('button').focus()};
$('chiudi').onclick=()=>{$('apri').click();$('apri').focus()};$('tutto').onclick=()=>apri(null);$('lato').onclick=e=>{const b=e.target.closest('button');if(b)apri(zona,b.dataset.l,pat)};
$('giri').onclick=e=>{const b=e.target.closest('button');if(b)gira(+b.dataset.r)};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('lista').classList.contains('on')){$('apri').click();$('apri').focus()}else if(pat)apri(zona,lato);else if(zona)apri(null)});
addEventListener('popstate',()=>{const z=zona,a=location.hash.slice(1).split('/')[0].replace(/-sx$/,'');if(z||Object.hasOwn(ZONE,a)){if(fase!=='fermo'&&fase!=='gira')subito();else mostra();if(!z&&zona)scena.scrollIntoView()}});
scena.querySelector('.menu').addEventListener('focusin',()=>{if(fase==='attesa'||fase==='entra')subito()});

/* ---------- avvio: il video si scarica quando la sezione si avvicina, parte quando si vede ---------- */
function subito(){carica();misura();arriva()}
new ResizeObserver(()=>{if(!F)return;const prima=vert;carica();misura();if(prima!==vert&&fase!=='attesa'){corsa++;fase='fermo';mostraFoto();ferma()}vai(1)}).observe(scena);
const avvia=()=>new IntersectionObserver((e,o)=>{if(!e.some(x=>x.isIntersecting))return;o.disconnect();carica();misura();vai(1);
 new IntersectionObserver((e,o)=>{if(e.at(-1).intersectionRatio>=.6){o.disconnect();entra()}},{threshold:.6}).observe(scena)},{rootMargin:'150% 0px'}).observe(scena);
if(document.readyState==='complete')avvia();else addEventListener('load',avvia,{once:true}); // prima la foto e i testi, poi il video
{const a=location.hash.slice(1).split('/')[0].replace(/-sx$/,'');if(Object.hasOwn(ZONE,a)&&!ZONE[a].fuori){subito();scena.scrollIntoView()}}
window.STATUA={stato:()=>({fase,retro,zona,lato,pat,t:vid.currentTime,k:V&&V.k})};
})();
