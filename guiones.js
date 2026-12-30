// Guiones para leer en guion.html?g=<clave>. Cada escena: n = nombre corto (arriba), e = etiqueta, t = texto (<em> = énfasis en naranja).
// Los agrega Claude Code cuando un guion queda aprobado (regla de Nelson, 24-11-2026).
// Dicción (29-12-2026, todos los guiones nuevos de Nelson; él LEE la frase): partes: true, diccion: { palabras: ["pa·la·bra"] }, a = actuación, <em> = fuerza, ↗ ↘ = sube o baja la voz, | = toma aire.
window.NC_GUIONES = {
  "cerebro-faltan": {
    titulo: "Cerebro <b>· lo que falta</b>",
    nombre: "Cerebro lo que falta",
    partes: true,
    diccion: { palabras: ["mán·da·se·lo", "in·te·re·so", "vi · ai · pi", "al · je·fe"] },
    escenas: [
      { n: "1/4", e: "1 · ACELERADO", a: "Orgulloso al principio. Después, cada «o» suena más desesperada.", t: "Estoy editando fotos | como una <em>máquina</em>,↗ | y me peleo con alguien | <em>que quiero</em>,↗ | o me hablan,↗ | o me <em>intereso</em> en otra cosa…↗" },
      { n: "2/4", e: "2 · EL GUARDIA, FELIZ", a: "Cada cosa sube más. Al final, tres letras claritas: vi, ai, pi.", t: "¿Llega una pelea,↗ | un mensaje,↗ | una idea <em>nueva</em>?↗ | ¡Pase | <em>VIP</em>!↗" },
      { n: "3/4", e: "3 · LA REVELACIÓN", a: "Serio y suave. Calla un segundo después de «atención».", t: "Pero si tienes | <em>déficit de atención</em>…↘ | <em>al</em> jefe le cuesta más | que le hagan caso.↘" },
      { n: "4/4", e: "4 · CON UNA SONRISA", a: "Despacio en la primera palabra: mán-da-se-lo.", t: "<em>Mándaselo</em> | a esa persona↗ | que empieza <em>todo</em>↗ | y no termina <em>nada</em>.↘" }
    ]
  },
  "cerebro": {
    titulo: "Un cerebro <b>como el mío</b>",
    nombre: "Cerebro voz",
    partes: true,
    diccion: { palabras: ["neu·ro·cien·cia", "sa·lien·cia", "e·je·cu·ti·va", "dé·fi·cit", "ter·mi·nar·las", "cas·ti·gues"] },
    escenas: [
      { n: "1/19", e: "1 · CON INTRIGA", a: "Más bajito, cerca del celular, como un secreto.", t: "Hay algo que <em>no soporto</em>↗ | de tener un cerebro | como el <em>mío</em>.↘" },
      { n: "2/19", e: "2 · CANSADO DE TI MISMO", a: "Empieza con energía. En «pero» baja y suspira.", t: "Puedo hacer <em>mil cosas</em> | al mismo tiempo…↗ | pero me <em>cuesta</em> terminarlas,↘ | porque se me va la onda.↘" },
      { n: "3/19", e: "3 · ACELERADO", a: "Orgulloso al principio. Cada «o» suena más desesperada.", t: "Estoy editando fotos | como una <em>máquina</em>,↗ | y me peleo con alguien que quiero,↗ | o me hablan,↗ | o me intereso en otra cosa…↗" },
      { n: "4/19", e: "4 · SECO", a: "Espera un segundo. Dilo serio, sin gritar.", t: "y <em>se acabó</em> el día.↘" },
      { n: "5/19", e: "5 · EL CEREBRO, EMOCIONADO", a: "Voz de niño curioso, ojos bien abiertos.", t: "Y mi cerebro:↘ | «Ajá,↗ ¿y esto <em>qué es</em>?↗ | ¡Vamos para <em>allá</em>!».↗" },
      { n: "6/19", e: "6 · CON CONFIANZA", a: "Media sonrisa, de «espérate, que te lo explico».", t: "Suena <em>exagerado</em>,↗ | pero la neurociencia | lo <em>explica</em>.↘" },
      { n: "7/19", e: "7 · EXPLICANDO", a: "Despacio, como si se lo contaras a un niño.", t: "Tu cerebro tiene un <em>guardia</em> | en la puerta:↗ | la red de saliencia.↘ | Él decide | qué es lo <em>urgente</em>.↘" },
      { n: "8/19", e: "8 · EL GUARDIA, BRAVO", a: "La pregunta, normal. La respuesta, con voz gruesa y mandona.", t: "¿Llega la edición | de las fotos?↗ | ¡A la <em>fila</em>!↘" },
      { n: "9/19", e: "9 · EL GUARDIA, FELIZ", a: "Cada cosa sube más. En «pase VIP» abre los brazos.", t: "¿Llega una pelea,↗ | un mensaje,↗ | una idea nueva?↗ | ¡Pase <em>VIP</em>!↗" },
      { n: "10/19", e: "10 · PRESENTANDO AL JEFE", a: "Tranquilo, como el que ya sabe lo que viene.", t: "Ahí le toca al <em>jefe</em>,↗ | la red ejecutiva,↘ | decir:" },
      { n: "11/19", e: "11 · EL JEFE, REGAÑANDO", a: "Voz de jefe cansado. Marca bien «primero».", t: "«Muy bonito todo,↗ | pero <em>primero</em> | terminamos las fotos».↘" },
      { n: "12/19", e: "12 · LA REVELACIÓN", a: "Serio y suave. Calla un segundo después de «atención».", t: "Pero si tienes | <em>déficit de atención</em>…↘ | al jefe le cuesta más | que le <em>hagan caso</em>.↘" },
      { n: "13/19", e: "13 · CON PICARDÍA", a: "Como contando un bochinche.", t: "Entonces se mete otra,↗ | la red por <em>defecto</em>,↘ | a echar <em>cuento</em>:↗" },
      { n: "14/19", e: "14 · PELEANDO SOLO", a: "Actúalo: duda, arrepiéntete y al final ríndete.", t: "«¿Por qué me dijo eso?↗ | ¿Le <em>escribo</em>?↗ | No,↘ mejor no.↘ | Bueno…↗ <em>sí</em>».↘" },
      { n: "15/19", e: "15 · DERROTADO", a: "Suspira antes de empezar. El final, con pena graciosa.", t: "Cuando vienes a ver,↗ | pasaron <em>veinte minutos</em>.↘ | Y la foto ahí,↗ | con un solo ojo editado.↘" },
      { n: "16/19", e: "16 · COMPRENSIVO", a: "Baja la velocidad. Ahora le hablas a esa persona.", t: "Por eso, a veces | no es que te <em>falte</em> atención.↘" },
      { n: "17/19", e: "17 · COMPRENSIVO", a: "Empieza ligero y termina con peso en «traerla de vuelta».", t: "Es que se te va | con todo el que toca la <em>puerta</em>,↗ | y cuesta un mundo | traerla de <em>vuelta</em>.↘" },
      { n: "18/19", e: "18 · CON CARIÑO", a: "Lento y suave. Respira de verdad donde dice.", t: "Así que <em>no te castigues</em>.↘ | Respira,↘ | y termina | <em>una sola</em> cosa.↘" },
      { n: "19/19", e: "19 · CON UNA SONRISA", a: "Señala al celular, cómplice, como a un pana.", t: "Mándaselo a esa persona↗ | que empieza <em>todo</em>↗ | y no termina <em>nada</em>.↘" }
    ]
  },
  "practica": {
    titulo: "Práctica de <b>dicción</b>",
    nombre: "Practica diccion",
    partes: true,
    diccion: { palabras: ["gra·dua·ción", "pre·bo·das", "a·ba·ni·co", "Ca·na·ja·gua", "e·ne · ce · es·tu·dio"] },
    escenas: [
      { n: "1/8", e: "1 · TRANQUILO", a: "Como si le contaras tu día a un amigo. Termina cada palabra.", t: "Hoy tengo una <em>graduación</em>↗ | y mañana,↗ | dos <em>prebodas</em>.↘" },
      { n: "2/8", e: "2 · CON ORGULLO", a: "Pecho arriba y sonrisa. Que se oigan las eses del final.", t: "En <em>Las Tablas</em>↗ | todos los sábados | hay fotos.↘" },
      { n: "3/8", e: "3 · CON PICARDÍA", a: "Media sonrisa, como contando un chisme. Haz esperar el final.", t: "Sacó un <em>abanico</em> naranja…↗ | y se robó la sesión.↘" },
      { n: "4/8", e: "4 · DE RISA", a: "Empieza serio y ríete en «aguacero».", t: "Subimos a <em>Canajagua</em>…↗ | y nos cayó | tremendo <em>aguacero</em>.↘" },
      { n: "5/8", e: "5 · TU GANCHO: CON INTRIGA", a: "Más bajito, cerca del celular, como un secreto.", t: "Hay algo que <em>no soporto</em>↗ | de tener un cerebro | como el <em>mío</em>.↘" },
      { n: "6/8", e: "6 · CANSADO DE TI MISMO", a: "La primera parte con energía. En «pero» baja y suspira.", t: "Puedo hacer <em>mil cosas</em> | al mismo tiempo…↗ | pero me <em>cuesta</em> terminarlas,↘ | porque se me va la onda.↘" },
      { n: "7/8", e: "7 · EL CEREBRO, EMOCIONADO", a: "Voz de niño curioso, ojos bien abiertos.", t: "Y mi cerebro:↘ | «Ajá,↗ ¿y esto <em>qué es</em>?↗ | ¡Vamos para <em>allá</em>!»↗" },
      { n: "8/8", e: "8 · CON CARIÑO", a: "Lento y suave. Mira al celular como a esa persona.", t: "Así que <em>no te castigues</em>.↘ | Respira…↘ | y termina | <em>una sola</em> cosa.↘" }
    ]
  },
  "dos-pilares": {
    titulo: "Mis dos <b>pilares</b>",
    nombre: "Dos pilares voz",
    escenas: [
      { n: "CLIP 1", e: "1 · VOZ EN OFF (suave, íntimo)", t: "Crecí rodeado del amor, el sacrificio… <em>y la abnegación de dos grandes mujeres.</em>" },
      { n: "CLIP 3", e: "3 · VOZ EN OFF (pausa después de «logros»)", t: "Muchos de mis logros… <em>nacieron de sacrificios que entonces no comprendía.</em>" },
      { n: "CLIP 5", e: "5 · A ELLAS (voz un poco quebrada)", t: "Gracias por siempre creer en mí, por impulsarme a seguir mis sueños… <em>y por seguir estando para mí, aun a mis 30 años.</em>" },
      { n: "CLIP 6", e: "6 · VOZ EN OFF (énfasis en «dos pilares»)", t: "Yo soy quien soy… porque tuve <em>dos pilares fuertes</em> que me sostuvieron." }
    ]
  },
  "tutorial-galeria": {
    titulo: "Compra tus fotos <b>NC</b>",
    nombre: "Tutorial galeria",
    escenas: [
      { n: "GANCHO", e: "1 · GANCHO", t: "Oye, ¿todavía te buscas foto por foto? Eso se acabó. <em>NC Studio ya tiene su propia plataforma:</em> escribes tu dorsal… <em>y mira lo que pasa.</em>" },
      { n: "ESCENA 2", e: "2 · EL LINK", t: "Es facilito: tocas el <em>link de mis historias</em> y caes directo en tu carrera. Ahí te buscas de dos formas: por tu cara… o por tu dorsal." },
      { n: "ESCENA 3", e: "3 · TU CARA", t: "Por la cara: entras al <em>directorio de rostros,</em> tocas la tuya… y de una te salen todas tus fotos." },
      { n: "ESCENA 4", e: "4 · TU DORSAL", t: "Y si te sabes tu dorsal, todavía más rápido: lo pones en <em>Buscar por dorsal</em> y listo." },
      { n: "ESCENA 5", e: "5 · CORAZONCITO", t: "Las que más te gusten, dale al <em>corazoncito.</em> Y ojo: si nos sigues en Instagram y subes la captura, <em>todas las que elijas te salen en cinco dólares.</em> ¡Aprovecha!" },
      { n: "ESCENA 6", e: "6 · YAPPY", t: "Después pones tu nombre y tu celular, pagas con <em>Yappy…</em> y ya quedaste en la fila." },
      { n: "ESCENA 7", e: "7 · ZONA VIP", t: "Yo te las voy editando por turno, y cuando estén listas te llega un <em>WhatsApp.</em> Entras a tu <em>Zona VIP</em> y las descargas en buena calidad." },
      { n: "CIERRE", e: "8 · CIERRE", t: "Así de fácil: <em>te buscas, las eliges y las descargas.</em> ¡El link está en mis historias!" }
    ]
  },
  "leones-por-que": {
    titulo: "¿Por qué organizamos <b>esta carrera?</b>",
    nombre: "Leones por que carrera",
    escenas: [
      { n: "GANCHO", e: "1 · GANCHO", t: "El nueve de octubre tembló la tierra… y por eso, <em>esta carrera ya no es una carrera más.</em> Te explico." },
      { n: "ESCENA 2", e: "2 · CARPAS", t: "Ese día, a muchas familias se les cayeron las paredes… y algunas terminaron <em>durmiendo en carpas.</em>" },
      { n: "ESCENA 3", e: "3 · MIENTRAS TANTO", t: "Y mientras todos veíamos las noticias, los Leones de Las Tablas ya estaban <em>pasando agua de mano en mano.</em>" },
      { n: "ESCENA 4", e: "4 · CASA POR CASA", t: "<em>Casa por casa:</em> comida, agua… hasta una silla de ruedas." },
      { n: "ESCENA 5", e: "5 · PERO", t: "Pero la ayuda se acaba rápido. Y a muchas de esas familias <em>todavía les falta para levantarse.</em>" },
      { n: "ESCENA 6", e: "6 · POR ESO", t: "Por eso, parte de lo que se recaude en la Carrera Caminata por la Diabetes <em>va directo a ellas.</em>" },
      { n: "ESCENA 7", e: "7 · LA OTRA RAZÓN", t: "Y ojo, que la otra razón también pesa: <em>la diabetes.</em> Moverte, aunque sea caminando, ayuda a prevenirla." },
      { n: "ESCENA 8", e: "8 · O SEA", t: "O sea: caminas cinco kilómetros, te cuidas tú… y ayudas a que <em>una familia vuelva a su casa.</em>" },
      { n: "ESCENA 9", e: "9 · ¿Y TÚ?", t: "La última vez, la salida se veía así. Este año, <em>¿vas a estar ahí… o te lo van a contar?</em>" },
      { n: "CIERRE", e: "10 · CIERRE", t: "Domingo trece de diciembre, siete de la mañana. Inscríbete en soylamarca punto com… <em>y ve por esta medalla.</em>" }
    ]
  },
  "leones-carlos": {
    titulo: "La historia de <b>Carlos</b>",
    nombre: "Leones historia de Carlos",
    escenas: [
      { n: "ENTRAS TÚ", e: "3 · ¿TE IMAGINAS?", t: "¿Te imaginas? Toda una vida sin ir al médico… y enterarte de que eres diabético <em>por un simple clavo.</em> Así empezó todo para Carlos: un mes y dieciocho días en el hospital, a punta de antibiótico." },
      { n: "ESCENA 4", e: "4 · EL GIRO", t: "Y cuando por fin lo operan, el siete de octubre, y ya creían que lo peor había pasado… dos días después, <em>la tierra tiembla.</em>" },
      { n: "ESCENA 5", e: "5 · LA CUÑADA", t: "Ese día, su cuñada pasó el susto de su vida. A las doce y cincuenta y tres sacó a los niños de la cama. Y a las doce y cincuenta y seis… <em>esa pared se vino abajo, justo donde dormían.</em>" },
      { n: "ESCENA 6", e: "6 · TRES MINUTOS", t: "Tres minutos. <em>Solo tres minutos</em> los separaron de una tragedia." },
      { n: "ESCENA 7", e: "7 · NUEVE DÍAS", t: "Y como si fuera poco, les tocó pasar <em>nueve días afuera,</em> bajo la lluvia y con los colchones mojados." },
      { n: "ESCENA 8", e: "8 · LA GALERA", t: "¿Y sabes quién armó la galera donde viven ahora? Él solito. <em>Con un solo pie…</em> y sin ayuda de nadie." },
      { n: "ESCENA 9", e: "9 · NO SE RINDE", t: "Y aun así, Carlos no se ha rendido. Hoy se toma sus pastillas, se cuida en la comida… y de sus nueve citas, <em>fue a todas.</em>" },
      { n: "ESCENA 10", e: "10 · EL LLAMADO", t: "Carlos ya hizo su parte. Pero una casa <em>no se levanta con un solo pie.</em>" },
      { n: "ESCENA 11", e: "11 · LA CARRERA", t: "Este año, la Carrera Caminata por la Diabetes, del Club de Leones, <em>también ayuda a familias como la suya.</em>" },
      { n: "CIERRE", e: "12 · CIERRE", t: "Mira: tú corres una mañana… y ellos reciben ayuda <em>por meses.</em> Inscríbete en soylamarca punto com, y este trece de diciembre, <em>corre o camina por Carlos.</em>" }
    ]
  },
  "leones-arreglo": {
    titulo: "Arreglo: <b>Dr. Belisario Porras</b>",
    nombre: "Leones arreglo Belisario",
    escenas: [
      { n: "FRASE", e: "LÉELA 2 O 3 VECES", t: "Y mientras todos veíamos las noticias, <em>los Leones Doctor Belisario Porras</em> ya estaban pasando agua de mano en mano, de casa en casa." }
    ]
  },
  "leones-5km-juntos": {
    "titulo": "5 km por la diabetes <b>· Juntos</b>",
    "nombre": "Leones 5KM Juntos",
    "escenas": [
      {
        "n": "GANCHO",
        "e": "1 · GANCHO",
        "t": "Hay cosas que se disfrutan <em>más juntos</em>. Bueno, estos cinco kilómetros por la diabetes son una de esas."
      },
      {
        "n": "MOVERME MÁS",
        "e": "2 · MOVERME MÁS",
        "t": "Así que invita a ese amigo que siempre dice «<em>tengo que moverme más</em>»."
      },
      {
        "n": "SI TÚ VAS",
        "e": "3 · SI TÚ VAS",
        "t": "Dile «vamos, aunque sea caminando». Capaz te dice «<em>si tú vas, yo voy</em>»."
      },
      {
        "n": "MÁNDALE EL REEL",
        "e": "4 · MÁNDALE EL REEL",
        "t": "¿Ya pensaste en alguien? <em>Mándale este reel.</em>"
      },
      {
        "n": "PROMO 2×25",
        "e": "5 · PROMO 2×25",
        "t": "Son dos inscripciones por <em>veinticinco dólares</em>, solo hasta el diez de diciembre."
      },
      {
        "n": "CIERRE",
        "e": "6 · CIERRE",
        "t": "Este trece de diciembre, corran o caminen juntos. Inscríbanse en <em>soylamarca.com</em>."
      }
    ]
  },
  "abuela-ubicacion": {
    titulo: "La Cocina de mi Abuela · <b>¿Dónde queda?</b>",
    nombre: "Abuela ubicacion",
    escenas: [
      { n: "GANCHO", e: "1 · GANCHO (dilo con calma y una sonrisa)", t: "¿Sabías que a <em>siete minutos de Las Tablas</em> hay una cocina que sabe… <em>a la de tu abuela?</em>" }
    ]
  },
  "milagro-navideno": {
    titulo: "Un milagro <b>navideño</b>",
    nombre: "Santa milagro navideno",
    escenas: [
      { n: "CLIP 1", e: "1 · SANTA PREOCUPADO (unos 2 s)", t: "Las cuentas <em>no dan…</em>" },
      { n: "CLIP 2", e: "2 · SANTA ORGULLOSO (unos 10 s)", t: "Desde hace <em>14 años,</em> junto a Héroes sin Capa, llevamos la alegría de la Navidad a <em>cientos de niños</em> de diferentes comunidades." },
      { n: "CLIP 4", e: "4 · SANTA SERIO (pausa entre frases)", t: "Pero este año <em>es diferente.</em> El terremoto afectó a Los Cerros de Paja y comunidades aledañas en Los Pozos. <em>La escuela se derrumbó</em> y muchas familias necesitan nuestra ayuda." },
      { n: "CLIP 5", e: "5 · SANTA PREOCUPADO (unos 9 s)", t: "Más de <em>100 niños</em> nos esperan y todavía no tenemos los recursos suficientes para cumplir nuestra misión." },
      { n: "CLIP 7", e: "7 · SANTA CON ÁNIMO", t: "¡Hagámoslo! <em>Creemos juntos un milagro.</em>" },
      { n: "CLIP 8", e: "8 · SANTA PIDE AYUDA (cálido)", t: "<em>Panamá, necesitamos tu ayuda.</em> Dona al Yappy en pantalla y ayúdanos a llevar comida, juguetes y piñatas. Recuerda que <em>la magia de la Navidad</em> vive dentro de cada uno de nosotros." }
    ]
  },
  "navidad-nc": {
    titulo: "Feliz <b>Navidad</b>",
    nombre: "Navidad NC voz",
    escenas: [
      { n: "GANCHO", e: "1 · GANCHO (con intriga)", t: "Hay fotos que se planean por meses… y hay otras que <em>te las regala la Navidad.</em> Por estas, <em>pasamos la Nochebuena editando.</em>" },
      { n: "ESCENA 1", e: "2 · LA MAGIA (como un cuento)", t: "Era 23 de diciembre. Y cuando la magia de la Navidad toca tu puerta… la toca <em>sin que se lo pidas.</em> Y sin que te des cuenta." },
      { n: "ESCENA 2", e: "3 · LA BEBÉ (sonriendo)", t: "Por la mañana llegó una bebé con sus papás… y <em>se robó el corazón de todos.</em>" },
      { n: "ESCENA 3", e: "4 · LAS PIJAMAS (alegre)", t: "Después se pusieron sus pijamas… y el estudio se convirtió en <em>la sala de su casa.</em>" },
      { n: "ESCENA 4", e: "5 · NO PARAMOS", t: "Ese 23 no paramos en todo el día. Y el 24 seguimos, <em>foto por foto…</em> solo para que hoy tú las pudieras ver." },
      { n: "ESCENA 5", e: "6 · LO QUE ES LA NAVIDAD (despacio, con sentimiento)", t: "¿Y sabes qué me enseñaron estas fotos? Que la Navidad no es el arbolito, ni lo que hay debajo. Es un papá que <em>no puede dejar de mirar a su bebé.</em> Es el abrazo que no te suelta. <em>Es estar con los tuyos.</em>" },
      { n: "ESCENA 6", e: "7 · ABRAZA A LOS TUYOS", t: "Así que hoy abraza fuerte a los que tienes cerca. Y al que está lejos… <em>mándale este video,</em> para que sepa que lo quieres." },
      { n: "ESCENA 7", e: "8 · GRACIAS (de corazón)", t: "Y a ti, gracias. Por acompañarnos este 2026. Por cada mensaje, por cada foto, por dejarnos entrar en tus momentos. <em>Gracias a ti… estamos aquí.</em>" },
      { n: "CIERRE", e: "9 · FELIZ NAVIDAD (con alegría)", t: "De parte de Nelson y Charlie: que nunca te falte a quien abrazar. <em>¡Feliz Navidad!</em>" }
    ]
  },
  "polleras": {
    titulo: "Mil <b>Polleras</b>",
    nombre: "Polleras voz",
    escenas: [
      { n: "MERY 1", e: "HOY · MERY · GANCHO", t: "Si te vas a pasar horas vistiéndote de pollera… <em>que no te queden solo las fotos del celular.</em>" },
      { n: "MERY 2", e: "HOY · MERY · TODO LO QUE LLEVA (con risa)", t: "Porque mira nada más: las prendas, los tembleques… y después, <em>a ver cómo te montas en el carro.</em>" },
      { n: "MERY 3", e: "HOY · MERY · TE GUIAMOS", t: "Y si te da pena la cámara, tranquila. Nosotros te decimos <em>dónde va la mano</em> y para dónde mirar." },
      { n: "COMENTA", e: "HOY Y TODOS LOS REELS · COMENTA POLLERA", t: "Si quieres las tuyas para Mil Polleras, <em>comenta POLLERA</em> y te mando toda la info." },
      { n: "MERY 4", e: "HOY · MERY · BAILANDO (con alegría)", t: "Mery vino por unas fotos… <em>y no paraba de bailar.</em>" },
      { n: "MERY 5", e: "HOY · MERY · CIERRE (despacio)", t: "Porque la pollera después se guarda… <em>pero la foto se queda en la sala.</em>" },
      { n: "LILIANA 1", e: "28 DE DICIEMBRE · LILIANA (con risa)", t: "Le dijimos: míralo con amor. Y no pudo… <em>le ganó la risa.</em> Y nosotros felices, porque eso es lo que buscamos: que te olvides de la cámara… <em>y seas tú.</em>" },
      { n: "ARLINN", e: "1 DE ENERO · ARLINN", t: "¿Tú te pondrías una pollera con detalles negros? Arlinn sí. Y cuando pensábamos que no se podía ver mejor… <em>sacó un abanico naranja.</em> Negro y naranja, los colores de NC Studio. Imagínate nosotros. Ahora te toca a ti: ven con la tuya, <em>como a ti te gusta.</em>" },
      { n: "BETZY", e: "3 DE ENERO · BETZY DE GALA", t: "¿Y si ese día llueve? ¿O hace un calor que te corre el maquillaje? Tranquila, que también tenemos estudio. Betzy se hizo sus fotos adentro, con calma… <em>y mira esa pollera morada.</em>" },
      { n: "LILIANA 2", e: "5 DE ENERO · FALTAN 11 DÍAS", t: "Faltan once días para las Mil Polleras… <em>¿y tú todavía buscando los tembleques?</em> Tranquila. Tú ocúpate de tu pollera, que de las fotos nos encargamos nosotros." },
      { n: "MARYI", e: "10 DE ENERO · MARYI (suave)", t: "Toda de blanco, y con los tembleques de colores. No le hizo falta más. Eso tiene la pollera: <em>tú te la pones… y ya tienes la foto.</em>" },
      { n: "LILIANA 3", e: "11 DE ENERO · TU ESPOSO (con picardía)", t: "Si tu esposo dice que no le gustan las fotos… <em>enséñale este video.</em> Mira a Tojin y a Liliana: él con su sombrero, ella con su pollera… <em>y los dos muertos de risa.</em> Dile que no duele." },
      { n: "YERI", e: "12 DE ENERO · TUS PAPÁS (despacio)", t: "Tus papás tienen mil fotos tuyas. Pero dime… <em>¿cuántas tienen ellos dos, juntos?</em> La señora Yeri y el señor Pocho ya tienen las suyas. Este año, <em>regálaselas a los tuyos.</em>" },
      { n: "MERY 16", e: "16 DE ENERO · HOY SE BAILA (con alegría)", t: "Hoy Las Tablas <em>se viste de pollera.</em> Así que goza, baila, y tómale una foto a tu abuela. Y cuando pase la bulla, si te la quieres volver a poner con calma… <em>aquí estamos.</em>" }
    ]
  },
  "gracias-2026": {
    titulo: "Gracias por este <b>2026</b>",
    nombre: "Gracias 2026",
    escenas: [
      { n: "GANCHO", e: "1 · GANCHO (con gracia)", t: "Este año lloramos en una sesión, se nos atascó el carro en la arena y hasta nos dijeron que le hablamos a la gente como perrito. <em>Y aun así, lo repetiría completico.</em> Ven, que te cuento." },
      { n: "ENERO", e: "2 · ENERO (arrancando)", t: "Resulta que enero arrancó con todo: la primera carrera del año, en Agua Dulce, y Ana Gabriela metida en Stranger Things. <em>¿Y mi cumpleaños?</em> Lo pasé cruzando una finca entera, porque el Sueño de 15 de Dayana era en una cascada." },
      { n: "LIZ", e: "3 · FEBRERO (orgulloso)", t: "Entonces, en febrero, dijimos: <em>es tiempo de mejorar para ustedes.</em> Y empezamos un curso de un año con Liz Pinto. Con ella aprendimos muchísimo, y ahí llegaron el negro y el naranja, los colores que hoy son nuestra identidad, y una estrategia clara que todavía seguimos afinando." },
      { n: "CAFÉ", e: "4 · SOFY Y RAFA (suave)", t: "Y mientras tanto, Sofy y Rafa nos demostraban que <em>el amor y el café van de la mano.</em>" },
      { n: "LA BOTELLA", e: "5 · MARZO Y ABRIL (con risa)", t: "De ahí en adelante, cada mes salió con algo. En marzo terminamos en una cantera, por la graduación de Yinela. En abril, con Julissa, todo iba perfecto… <em>hasta que abrimos la botella.</em>" },
      { n: "MERLY", e: "6 · MERLY (despacio)", t: "Pero en mayo llegó Merly, <em>y ahí fue que lloramos.</em> Porque su mamá luchó años por seguir aquí, y pudo verla convertida en reina de su pueblo." },
      { n: "AGUACERO", e: "7 · JUNIO Y JULIO", t: "En junio, el aguacero en Canajagua <em>no nos dejó ni bajar del carro.</em> Y en julio nos fuimos a la Whale Race." },
      { n: "EL CARRO", e: "8 · EL CARRO (pausa antes de «la chiva»)", t: "¿Y el carro? Eso fue en agosto. Charlie, para ahorrar tiempo, dijo: «¿y si lo metemos por la playa?». Y bueno… <em>la chiva se engató.</em>" },
      { n: "SOFY XV", e: "9 · SOFY (suave, íntimo)", t: "Pero ese mismo mes, Sofy, la quinceañera, fue <em>la reina de carnaval</em> que tanto soñó con su mamá, que ya no está con nosotros." },
      { n: "RAPEROS", e: "10 · SEPTIEMBRE (con risa)", t: "En septiembre cumplimos siete años, ¿y qué hicimos? <em>Meternos a raperos.</em>" },
      { n: "TERREMOTO", e: "11 · OCTUBRE (serio)", t: "Hasta que en octubre vino el terremoto. Y ahí <em>decidimos recoger donaciones</em> para ayudar a los que lo necesitaban, y tú también estuviste." },
      { n: "PERRITO", e: "12 · EL PERRITO (con gracia)", t: "¿Y lo del perrito? Esa fue Velkis, porque le gritábamos <em>«¡muy bieeen, esooo!»</em>. Después, en noviembre, Vanessa celebró su cumpleaños con tremendo Level Up, Jhessielys se fue al viejo oeste, y cuando vinimos a ver, ya era diciembre, entre graduaciones y Navidad." },
      { n: "TU MOMENTO", e: "13 · HÁBLALE A ESA PERSONA", t: "Así que si tú sales en uno de estos recuerdos, <em>cuéntame aquí abajo cuál fue tu momento.</em>" },
      { n: "TODO", e: "14 · TODO A LO QUE NOS INVITASTE", t: "Porque mira todo a lo que nos invitaste: carreras, polleras, quinces, embarazos, baby showers, bautizos, cumpleaños… y hasta <em>dos prebodas</em> que todavía no te puedo enseñar." },
      { n: "GRACIAS", e: "15 · GRACIAS (despacio)", t: "<em>Gracias, de corazón,</em> por dejarnos estar ahí." },
      { n: "LA BODA", e: "16 · CIERRE (con picardía)", t: "Ahora solo nos falta la boda. Así que si te casas en el 2027… <em>ya tú sabes.</em>" }
    ]
  },
  "gracias-2026-partes": {
    titulo: "Gracias 2026 <b>por partes</b>",
    nombre: "Gracias 2026 por partes",
    partes: true,
    escenas: [
      { n: "1/29", e: "1 · GANCHO (con gracia)", t: "Este año lloramos en una sesión, se nos atascó el carro en la arena y hasta nos dijeron que le hablamos a la gente <em>como perrito.</em>" },
      { n: "2/29", e: "2 · VEN (cómplice)", t: "Y aun así, <em>lo repetiríamos completito.</em> Ven, que te cuento." },
      { n: "3/29", e: "3 · ENERO (arrancando)", t: "Resulta que enero arrancó con todo. La primera carrera del año fue en Agua Dulce, y luego de eso Ana Gabriela se metió en <em>Stranger Things.</em>" },
      { n: "4/29", e: "4 · CASCADA (con risa)", t: "Y mi cumpleaños lo pasamos cruzando una finca entera, porque el Sueño de 15 de Dayana <em>era una cascada.</em>" },
      { n: "5/29", e: "5 · FEBRERO (decidido)", t: "Entonces, en febrero dijimos: <em>es tiempo de mejorar para ustedes.</em> Y empezamos un curso de todo un año con Liz Pinto." },
      { n: "6/29", e: "6 · COLORES (orgulloso)", t: "Con ella aprendimos muchas cosas, y de ahí llegaron nuestros colores, <em>el negro y el naranja,</em> que son hoy en día nuestra identidad." },
      { n: "7/29", e: "7 · ESTRATEGIA (sigue la idea)", t: "Además de <em>una estrategia clara</em> para poder vender, que seguimos afinando." },
      { n: "8/29", e: "8 · CAFÉ (suave)", t: "Mientras tanto, Sofy y Rafa nos demostraron que <em>el amor y el café van de la mano.</em>" },
      { n: "9/29", e: "9 · MARZO (con ritmo)", t: "Y de ahí en adelante, el año comenzó a correr. En marzo terminamos en una cantera, por la graduación de <em>Yinela.</em>" },
      { n: "10/29", e: "10 · LA BOTELLA (con risa)", t: "En abril, con Julissa, todo iba perfecto… <em>hasta que abrimos una botella.</em>" },
      { n: "11/29", e: "11 · MERLY (despacio)", t: "Y en mayo llegó Merly. <em>Ahí fue que lloramos,</em> porque su mamá luchó muchos años contra el cáncer para poder verla convertida en la reina de su pueblo." },
      { n: "12/29", e: "12 · AGUACERO (con ritmo)", t: "En junio, el aguacero en Canajagua <em>no nos dejó bajar del carro,</em> y en julio nos fuimos a la Whale Race." },
      { n: "13/29", e: "13 · EL CARRO (con gracia)", t: "¿Y el carro? Eso fue en agosto. Charlie, para ahorrar tiempo, dijo: <em>«¿y si lo metemos a la playa?».</em>" },
      { n: "14/29", e: "14 · LA CHIVA (remate)", t: "Bueno… <em>la chiva se engató.</em>" },
      { n: "15/29", e: "15 · SOFY XV (suave, íntimo)", t: "Pero ese mismo mes, Sofy, la quinceañera, fue <em>la reina de carnaval</em> que su mamá, que ya no está con nosotros, tanto soñó." },
      { n: "16/29", e: "16 · CORAZÓN (bajito)", t: "Eso me partió el corazón." },
      { n: "17/29", e: "17 · RAPEROS (con risa)", t: "En septiembre cumplimos siete años, ¿y qué hicimos? <em>Nos metimos a raperos,</em> fuimos al Uverito Challenge y mi ahijada terminó trepada en un palo." },
      { n: "18/29", e: "18 · NACIÓN DEL FUEGO (dramático)", t: "Hasta que <em>la Nación del Fuego atacó,</em> y con octubre llegó el terremoto." },
      { n: "19/29", e: "19 · TERREMOTO (serio)", t: "Ahí todo cambió. La verdad que nos pegó muy duro, y <em>decidimos recoger donaciones</em> para ayudar a quienes más lo necesitaban." },
      { n: "20/29", e: "20 · ESTUVISTE TÚ (de corazón)", t: "Y <em>ahí estuviste tú.</em> Muchas gracias." },
      { n: "21/29", e: "21 · PERRITO (con gracia)", t: "Y lo del perrito, esa fue Velkis, que le gritábamos: <em>«¡muy bien, eso!».</em> Y ella nos dijo que le hablábamos como perrito a la gente." },
      { n: "22/29", e: "22 · NOVIEMBRE (con ritmo)", t: "Después, en noviembre, Vanessa celebró su cumpleaños con <em>tremendo Level Up,</em> y Jhessielys se fue al viejo oeste." },
      { n: "23/29", e: "23 · DICIEMBRE (sigue la idea)", t: "Y cuando vinimos a ver, ya era diciembre, y entre graduaciones y Navidad <em>se nos fue el año.</em>" },
      { n: "24/29", e: "24 · TU MOMENTO (háblale a esa persona)", t: "Así que si tú sales en uno de estos recuerdos, <em>cuéntame aquí abajo cuál fue tu mejor momento.</em>" },
      { n: "25/29", e: "25 · TODO (con ritmo)", t: "Porque mira, <em>tú nos invitaste a todo:</em> a carreras, mil polleras, 15 años, embarazos, baby shower, bautizos, cumpleaños…" },
      { n: "26/29", e: "26 · PREBODAS (secreto)", t: "Y hasta <em>prebodas</em> que aún no te puedo enseñar." },
      { n: "27/29", e: "27 · GRACIAS (despacio)", t: "Gracias por invitarnos, gracias por hacernos formar parte de tus recuerdos. Eso lo valoramos, uff, <em>muchísimo.</em>" },
      { n: "28/29", e: "28 · LAS BODAS (con picardía)", t: "Y ahora solo nos falta una cosa: <em>las bodas.</em>" },
      { n: "29/29", e: "29 · CIERRE (con picardía)", t: "Así que si te casas en el 2027, <em>ya sabes, llámanos.</em>" }
    ]
  },
  "gracias-2026-faltan": {
    titulo: "Gracias 2026 <b>lo que falta</b>",
    nombre: "Gracias 2026 lo que falta",
    partes: true,
    escenas: [
      { n: "1/4", e: "1 · YASHIRI (con emoción)", t: "Y con Yashiri, nuestra cosplayer oficial, nos metimos en el mundo de <em>Pokémon y Dragon Ball.</em>" },
      { n: "2/4", e: "2 · BOQUETE (contando el viaje)", t: "Y ese mismo mes nos fuimos <em>hasta Boquete</em> con Beshi, nuestra primera sesión fuera de Los Santos." },
      { n: "3/4", e: "3 · SUEÑOS DE 15 (bonito)", t: "También cumplimos <em>Sueños de 15:</em> el de María, con sus caballos, y el de Sara, mágico y clásico, a su propio estilo." },
      { n: "4/4", e: "4 · BEBÉS (con ternura)", t: "Y hasta <em>vimos nacer</em> a nuestros bebés NC, como Amelie y Angelito." }
    ]
  },
  "polleras-1": {
    titulo: "Polleras · <b>tanda 1</b>",
    nombre: "Polleras tanda 1",
    partes: true,
    escenas: [
      { n: "1/14", e: "DIABLO · 1 de 4 (con risa)", t: "Resulta que terminamos la sesión, y el Diablo Tun Tun solo quería una cosa: <em>su cajita feliz.</em>" },
      { n: "2/14", e: "DIABLO · 2 de 4 (como chisme)", t: "Pidió, guardó su factura y se puso a esperar… <em>igualito que tú y que yo.</em>" },
      { n: "3/14", e: "DIABLO · 3 de 4 (cálido)", t: "Porque con nosotros el traje se respeta, <em>pero uno también se ríe.</em>" },
      { n: "4/14", e: "DIABLO · 4 de 4 (pregunta)", t: "¿Y tú? ¿Dónde has terminado comiendo <em>vestida de pollera?</em>" },
      { n: "5/14", e: "EMILY · 1 de 4 (suave)", t: "Esta pollera no salió de una tienda. <em>La hizo su mamá,</em> puntada a puntada." },
      { n: "6/14", e: "EMILY · 2 de 4 (con orgullo)", t: "Por eso, cuando Emily se la puso, no solo se veía linda. <em>Se le notaba el orgullo.</em>" },
      { n: "7/14", e: "EMILY · 3 de 4 (despacio)", t: "¿Y sabes dónde terminó la foto que más le gustó? En un cuadro… <em>para su mamá.</em>" },
      { n: "8/14", e: "EMILY · 4 de 4 (pregunta)", t: "¿Y la tuya? <em>¿Quién la hizo?</em>" },
      { n: "9/14", e: "YERI Y POCHO · 1 de 3 (suave)", t: "Hay amores que no dicen mucho… <em>pero se les nota.</em>" },
      { n: "10/14", e: "YERI Y POCHO · 2 de 3 (con cariño)", t: "Mira a la señora Yeri y al señor Pocho: ella con su pollera, él con su sombrero… <em>y esa mirada, que no se ensaya.</em>" },
      { n: "11/14", e: "YERI Y POCHO · 3 de 3 (invitando)", t: "Así que este año no vengas sola. <em>Trae a esa persona</em> que siempre te acompaña." },
      { n: "12/14", e: "MERLY · SU MAMÁ · 1 de 3 (bajito)", t: "Fíjate en su mamá. La estaba viendo vestida de pollera… <em>y se le salieron las lágrimas.</em>" },
      { n: "13/14", e: "MERLY · SU MAMÁ · 2 de 3 (con cariño)", t: "Es que ese día, Merly era <em>la reina de su pueblo.</em>" },
      { n: "14/14", e: "MERLY · SU MAMÁ · 3 de 3 (a una mamá)", t: "Y tu niña también va a crecer, más rápido de lo que tú crees. Así que <em>guárdale este día.</em>" }
    ]
  },
  "polleras-2": {
    titulo: "Polleras · <b>tanda 2</b>",
    nombre: "Polleras tanda 2",
    partes: true,
    escenas: [
      { n: "1/15", e: "PEDASÍ · 1 de 4 (con orgullo)", t: "Esto no es un disfraz. <em>Esto es lo que somos.</em>" },
      { n: "2/15", e: "PEDASÍ · 2 de 4 (con ritmo)", t: "Es la familia, es la música, y es lo que los grandes <em>les enseñan a los chicos.</em>" },
      { n: "3/15", e: "PEDASÍ · 3 de 4 (contando)", t: "Por eso agarramos el estudio completo… <em>y nos lo llevamos hasta Pedasí.</em>" },
      { n: "4/15", e: "PEDASÍ · 4 de 4 (pregunta)", t: "Y ahora nos toca Las Tablas. ¿Y tú? <em>¿Con quién vas?</em>" },
      { n: "5/15", e: "MERLY · HACE 3 AÑOS · 1 de 4 (bajito)", t: "Hace tres años, la mamá de Merly no sabía <em>si iba a poder ver este momento.</em>" },
      { n: "6/15", e: "MERLY · HACE 3 AÑOS · 2 de 4 (despacio)", t: "Y ese día la vio así: con su pollera, <em>como la reina de su pueblo.</em>" },
      { n: "7/15", e: "MERLY · HACE 3 AÑOS · 3 de 4 (sincero)", t: "Nosotros creíamos que eran solo unas fotos. <em>Y era mucho más que eso.</em>" },
      { n: "8/15", e: "MERLY · HACE 3 AÑOS · 4 de 4 (a ella)", t: "Por eso te lo digo: <em>no lo dejes para después.</em>" },
      { n: "9/15", e: "YERI Y POCHO · ANTES · 1 de 4 (contando)", t: "Antes, para enamorar a alguien, <em>había que tener paciencia.</em>" },
      { n: "10/15", e: "YERI Y POCHO · ANTES · 2 de 4 (con picardía)", t: "Era una mirada detrás del abanico, un «¿la acompaño?», un baile… <em>y ya.</em>" },
      { n: "11/15", e: "YERI Y POCHO · ANTES · 3 de 4 (con cariño)", t: "Y mira a la señora Yeri y al señor Pocho. Eso no se posa. <em>Eso se nota.</em>" },
      { n: "12/15", e: "YERI Y POCHO · ANTES · 4 de 4 (pregunta)", t: "¿Y a ti? <em>¿Quién te acompaña este año?</em>" },
      { n: "13/15", e: "EMILY · PUNTADA · 1 de 3 (suave)", t: "Una mamá cosió esta pollera puntada a puntada… <em>y su hija se la puso con orgullo.</em>" },
      { n: "14/15", e: "EMILY · PUNTADA · 2 de 3 (despacio)", t: "Porque hay cosas que no se compran. Y una pollera hecha por tu mamá <em>es una de esas.</em>" },
      { n: "15/15", e: "EMILY · PUNTADA · 3 de 3 (pregunta)", t: "Y a ti, ¿quién te enseñó <em>a querer la pollera?</em>" }
    ]
  },
  "polleras-3": {
    titulo: "Polleras · <b>tanda 3</b>",
    nombre: "Polleras tanda 3",
    partes: true,
    escenas: [
      { n: "1/12", e: "TAMBORITO · 1 de 4 (con risa)", t: "Esta sesión empezó con Taylor Swift… <em>y mira cómo terminó.</em>" },
      { n: "2/12", e: "TAMBORITO · 2 de 4 (como chisme)", t: "Llegó la siguiente familia, nos enteramos de que Jhesielis cantaba tamborito, <em>y obvio: la pusimos a cantar.</em>" },
      { n: "3/12", e: "TAMBORITO · 3 de 4 (con risa)", t: "¿Y el tambor? <em>El tambor era una silla.</em>" },
      { n: "4/12", e: "TAMBORITO · 4 de 4 (pregunta)", t: "¿Y tú? <em>¿Ya estás lista?</em>" },
      { n: "5/12", e: "MERLY · CHIQUITA · 1 de 4 (con ternura)", t: "Mírala: chiquita… <em>pero con pollera de reina.</em>" },
      { n: "6/12", e: "MERLY · CHIQUITA · 2 de 4 (alegre)", t: "Y nada de ponerla tiesa. <em>Aquí la dejamos jugar,</em> reírse y bailar." },
      { n: "7/12", e: "MERLY · CHIQUITA · 3 de 4 (cálido)", t: "Porque cuando se olvidan de la cámara, <em>ahí es que sale la foto.</em>" },
      { n: "8/12", e: "MERLY · CHIQUITA · 4 de 4 (pregunta)", t: "¿Y tu niña? <em>¿De qué va vestida este sábado?</em>" },
      { n: "9/12", e: "ARLINN · MAÑANA · 1 de 4 (con emoción)", t: "Mañana es el día. Ya tienes la pollera, ya tienes las prendas… <em>¿y quién te toma las fotos?</em>" },
      { n: "10/12", e: "ARLINN · MAÑANA · 2 de 4 (con risa)", t: "Porque le dices a tu prima: «Tómame una». <em>Y salió movida.</em>" },
      { n: "11/12", e: "ARLINN · MAÑANA · 3 de 4 (seguro)", t: "Mejor con nosotros, que ahí mismo <em>vas viendo cómo quedas.</em>" },
      { n: "12/12", e: "ARLINN · MAÑANA · 4 de 4 (tranquilo)", t: "Y si mañana no te da tiempo, tranquila: <em>la sesión puede ser después.</em>" }
    ]
  }
};
