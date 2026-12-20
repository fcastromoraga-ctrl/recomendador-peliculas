// Datos del test. Fuente: doc "Diseño del test y arquetipos".
// Rasgos (0-100): densa, actual, mundo, contemplativa, fantasia, ambigua
const TRAITS=[
 ["densa","Liviana","Densa"],["actual","Clásica","Actual"],["mundo","Hollywood","Cine del mundo"],
 ["contemplativa","Adrenalina","Contemplación"],["fantasia","Realismo","Fantasía"],["ambigua","Historia clara","Ambigua"]];

// clave: [nombre, descripción, color, rasgos base densa/contemplativa/fantasia/ambigua]
const ARCH={
 REL:["El Relojero del Suspenso","Disfrutas la tensión bien armada, las pistas y el giro final.","#2b4c7e",[65,30,20,50]],
 BRU:["La Brújula Errante","Viajas por el cine del mundo; te gustan los ritmos lentos y lo cotidiano filmado con belleza.","#3f7d5c",[70,90,10,55]],
 ARQ:["El Arquitecto de Galaxias","Buscas ideas grandes, mundos construidos y espectáculo visual.","#4b3b8f",[60,45,95,50]],
 CRO:["El Cronista de la Calle","Prefieres la mafia, el poder y la vida dura contados con realismo.","#7a2e1f",[80,35,10,35]],
 GOL:["La Banda del Golpe Perfecto","Te encantan los robos, las estafas y los planes ingeniosos con personajes carismáticos.","#b8860b",[35,15,10,20]],
 SON:["La Sonrisa Torcida","Te ríes de lo incómodo: humor negro, ironía y sátira social.","#a0457a",[55,35,20,45]],
 DIS:["El Rey del Disparate","Quieres reírte fuerte con comedia absurda, física y sin culpa.","#e07b00",[10,10,25,10]],
 SUE:["El Habitante del Sueño","Te atraen lo extraño, lo onírico y las películas que se discuten después.","#5a2a82",[75,65,70,95]],
 CEL:["El Arqueólogo del Celuloide","Amas los clásicos en blanco y negro y la época de oro de Hollywood y Japón.","#5b5b5b",[45,45,20,20]],
 COR:["El Corazón en Llamas","Te quedas con las historias de amor, deseo y relaciones, alegres o tristes.","#c2263a",[65,60,15,40]],
 FOG:["La Fogata Compartida","Quieres aventura, emoción y películas para ver con otros y salir contento.","#2f8fb0",[15,20,65,10]],
 CAZ:["El Cazador de Sombras","Disfrutas el miedo, lo inquietante y el terror con ideas.","#1f1f2e",[65,40,70,45]]};

// [título en español, título original, año, director, arquetipo, cine del mundo (1) o Hollywood/inglés (0)]
const FILMS=[
["Vertigo","Vertigo",1958,"Alfred Hitchcock","REL",0],["Se7en","Se7en",1995,"David Fincher","REL",0],
["El club de la pelea","Fight Club",1999,"David Fincher","REL",0],["Zodiac","Zodiac",2007,"David Fincher","REL",0],
["Oldboy","Oldeuboi",2003,"Park Chan-wook","REL",1],["El secreto de sus ojos","El secreto de sus ojos",2009,"Juan José Campanella","REL",1],
["Prisoners","Prisoners",2013,"Denis Villeneuve","REL",0],
["Cuentos de Tokio","Tōkyō monogatari",1953,"Yasujiro Ozu","BRU",1],["Close-Up","Nema-ye Nazdik",1990,"Abbas Kiarostami","BRU",1],
["In the Mood for Love","Fa yeung nin wa",2000,"Wong Kar-wai","BRU",1],["Roma","Roma",2018,"Alfonso Cuarón","BRU",1],
["Drive My Car","Doraibu mai kā",2021,"Ryusuke Hamaguchi","BRU",1],["Perfect Days","Perfect Days",2023,"Wim Wenders","BRU",1],
["2001: Odisea del espacio","2001: A Space Odyssey",1968,"Stanley Kubrick","ARQ",0],["La guerra de las galaxias","Star Wars",1977,"George Lucas","ARQ",0],
["Stalker","Stalker",1979,"Andrei Tarkovsky","ARQ",1],["Alien, el octavo pasajero","Alien",1979,"Ridley Scott","ARQ",0],
["Blade Runner","Blade Runner",1982,"Ridley Scott","ARQ",0],["The Matrix","The Matrix",1999,"Lana y Lilly Wachowski","ARQ",0],
["Interstellar","Interstellar",2014,"Christopher Nolan","ARQ",0],["La llegada","Arrival",2016,"Denis Villeneuve","ARQ",0],
["Dune: Parte dos","Dune: Part Two",2024,"Denis Villeneuve","ARQ",0],
["El padrino","The Godfather",1972,"Francis Ford Coppola","CRO",0],["Taxi Driver","Taxi Driver",1976,"Martin Scorsese","CRO",0],
["Buenos muchachos","Goodfellas",1990,"Martin Scorsese","CRO",0],["Pulp Fiction","Pulp Fiction",1994,"Quentin Tarantino","CRO",0],
["Amores perros","Amores perros",2000,"Alejandro González Iñárritu","CRO",1],["Ciudad de Dios","Cidade de Deus",2002,"Fernando Meirelles","CRO",1],
["Los infiltrados","The Departed",2006,"Martin Scorsese","CRO",0],["There Will Be Blood","There Will Be Blood",2007,"Paul Thomas Anderson","CRO",0],
["El golpe","The Sting",1973,"George Roy Hill","GOL",0],["Perros de la calle","Reservoir Dogs",1992,"Quentin Tarantino","GOL",0],
["Fuego contra fuego","Heat",1995,"Michael Mann","GOL",0],["Snatch: cerdos y diamantes","Snatch",2000,"Guy Ritchie","GOL",0],
["La gran estafa","Ocean's Eleven",2001,"Steven Soderbergh","GOL",0],["Plan perfecto","Inside Man",2006,"Spike Lee","GOL",0],
["El apartamento","The Apartment",1960,"Billy Wilder","SON",0],["Fargo","Fargo",1996,"Joel y Ethan Coen","SON",0],
["Quémese después de leerse","Burn After Reading",2008,"Joel y Ethan Coen","SON",0],["El Gran Hotel Budapest","The Grand Budapest Hotel",2014,"Wes Anderson","SON",0],
["Relatos salvajes","Relatos salvajes",2014,"Damián Szifron","SON",1],["La favorita","The Favourite",2018,"Yorgos Lanthimos","SON",0],
["Parásitos","Gisaengchung",2019,"Bong Joon-ho","SON",1],
["Tonto y retonto","Dumb and Dumber",1994,"Peter Farrelly","DIS",0],["Billy Madison","Billy Madison",1995,"Tamra Davis","DIS",0],
["Happy Gilmore","Happy Gilmore",1996,"Dennis Dugan","DIS",0],["Loco por Mary","There's Something About Mary",1998,"Peter y Bobby Farrelly","DIS",0],
["El gran Lebowski","The Big Lebowski",1998,"Joel y Ethan Coen","DIS",0],["Muertos de risa","Shaun of the Dead",2004,"Edgar Wright","DIS",0],
["8½","8½",1963,"Federico Fellini","SUE",1],["Persona","Persona",1966,"Ingmar Bergman","SUE",1],
["El discreto encanto de la burguesía","Le Charme discret de la bourgeoisie",1972,"Luis Buñuel","SUE",1],
["¿Quieres ser John Malkovich?","Being John Malkovich",1999,"Spike Jonze","SUE",0],["Mulholland Drive","Mulholland Dr.",2001,"David Lynch","SUE",0],
["Eterno resplandor de una mente sin recuerdos","Eternal Sunshine of the Spotless Mind",2004,"Michel Gondry","SUE",0],
["Tiempos modernos","Modern Times",1936,"Charles Chaplin","CEL",0],["Casablanca","Casablanca",1942,"Michael Curtiz","CEL",0],
["Cantando bajo la lluvia","Singin' in the Rain",1952,"Stanley Donen y Gene Kelly","CEL",0],["Los siete samuráis","Shichinin no samurai",1954,"Akira Kurosawa","CEL",1],
["12 hombres en pugna","12 Angry Men",1957,"Sidney Lumet","CEL",0],["El bueno, el malo y el feo","Il buono, il brutto, il cattivo",1966,"Sergio Leone","CEL",1],
["Hable con ella","Hable con ella",2002,"Pedro Almodóvar","COR",1],["Lost in Translation","Lost in Translation",2003,"Sofia Coppola","COR",0],
["Una mujer fantástica","Una mujer fantástica",2017,"Sebastián Lelio","COR",1],["Llámame por tu nombre","Call Me by Your Name",2017,"Luca Guadagnino","COR",0],
["Retrato de una mujer en llamas","Portrait de la jeune fille en feu",2019,"Céline Sciamma","COR",1],["Vidas pasadas","Past Lives",2023,"Celine Song","COR",0],
["Volver al futuro","Back to the Future",1985,"Robert Zemeckis","FOG",0],["Jurassic Park","Jurassic Park",1993,"Steven Spielberg","FOG",0],
["El viaje de Chihiro","Sen to Chihiro no kamikakushi",2001,"Hayao Miyazaki","FOG",1],
["El señor de los anillos: la comunidad del anillo","The Lord of the Rings: The Fellowship of the Ring",2001,"Peter Jackson","FOG",0],
["Paddington 2","Paddington 2",2017,"Paul King","FOG",0],["Mujercitas","Little Women",2019,"Greta Gerwig","FOG",0],
["El bebé de Rosemary","Rosemary's Baby",1968,"Roman Polanski","CAZ",0],["El exorcista","The Exorcist",1973,"William Friedkin","CAZ",0],
["El resplandor","The Shining",1980,"Stanley Kubrick","CAZ",0],["La cosa","The Thing",1982,"John Carpenter","CAZ",0],
["¡Huye!","Get Out",2017,"Jordan Peele","CAZ",0],["El legado del diablo","Hereditary",2018,"Ari Aster","CAZ",0],
// películas de los duelos (también entran al banco de recomendaciones)
["La La Land","La La Land",2016,"Damien Chazelle","COR",0],["Manchester junto al mar","Manchester by the Sea",2016,"Kenneth Lonergan","COR",0],
["La ventana indiscreta","Rear Window",1954,"Alfred Hitchcock","REL",0],["Perdida","Gone Girl",2014,"David Fincher","REL",0],
["Entre navajas y secretos","Knives Out",2019,"Rian Johnson","GOL",0],["Memorias de un asesino","Salinui chueok",2003,"Bong Joon-ho","REL",1],
["Mad Max: Furia en el camino","Mad Max: Fury Road",2015,"George Miller","ARQ",0],["Paris, Texas","Paris, Texas",1984,"Wim Wenders","BRU",1],
["Boyhood","Boyhood",2014,"Richard Linklater","COR",0],["El laberinto del fauno","El laberinto del fauno",2006,"Guillermo del Toro","CAZ",1],
["El gran truco","The Prestige",2006,"Christopher Nolan","REL",0],["Ojos bien cerrados","Eyes Wide Shut",1999,"Stanley Kubrick","SUE",0],
["¿Qué pasó ayer?","The Hangover",2009,"Todd Phillips","DIS",0],["Langosta","The Lobster",2015,"Yorgos Lanthimos","SON",1],
["Antes del amanecer","Before Sunrise",1995,"Richard Linklater","COR",0],["Lawrence de Arabia","Lawrence of Arabia",1962,"David Lean","CEL",0]];
const BANK_SIZE=79; // las primeras 79 son la lista grande del test

// [rasgo o null, A, B, puntos de arquetipo para A, para B]
const DUELS=[
 ["densa","La La Land","Manchester junto al mar"],
 ["actual","La ventana indiscreta","Perdida"],
 ["mundo","Entre navajas y secretos","Memorias de un asesino"],
 ["contemplativa","Mad Max: Furia en el camino","Paris, Texas"],
 ["fantasia","Boyhood","El laberinto del fauno"],
 ["ambigua","El gran truco","Ojos bien cerrados"],
 [null,"¿Qué pasó ayer?","Langosta",{DIS:3},{SON:3}],
 [null,"Antes del amanecer","Lawrence de Arabia",{COR:3,BRU:1},{CEL:2,ARQ:2}]];
const DUEL_Q={densa:"¿Liviana o densa?",actual:"¿Clásica o actual?",mundo:"¿Hollywood o el mundo?",contemplativa:"¿Adrenalina o contemplación?",fantasia:"¿Realismo o fantasía?",ambigua:"¿Historia clara o ambigua?"};

const DIRECTORS=[
["Alfred Hitchcock","REL"],["Stanley Kubrick","ARQ"],["Akira Kurosawa","CEL"],["Federico Fellini","SUE"],["Ingmar Bergman","SUE"],
["Andrei Tarkovsky","BRU"],["Yasujiro Ozu","BRU"],["Billy Wilder","CEL"],["Charles Chaplin","CEL"],["Luis Buñuel","SUE"],
["Sergio Leone","CEL"],["Agnès Varda","BRU"],["David Lynch","SUE"],["Wong Kar-wai","BRU"],["Abbas Kiarostami","BRU"],
["Pedro Almodóvar","COR"],["Paul Thomas Anderson","CRO"],["Wes Anderson","SON"],["Yorgos Lanthimos","SON"],["Sofia Coppola","COR"],
["Greta Gerwig","FOG"],["Martin Scorsese","CRO"],["Francis Ford Coppola","CRO"],["Steven Spielberg","FOG"],["Quentin Tarantino","GOL"],
["David Fincher","REL"],["Christopher Nolan","ARQ"],["Denis Villeneuve","ARQ"],["Joel y Ethan Coen","SON"],["Ridley Scott","ARQ"],
["George Lucas","ARQ"],["Michael Mann","GOL"],["Steven Soderbergh","GOL"],["Guy Ritchie","GOL"],["Peter y Bobby Farrelly","DIS"],
["Edgar Wright","DIS"],["Bong Joon-ho","SON"],["Park Chan-wook","REL"],["Hayao Miyazaki","FOG"],["Guillermo del Toro","CAZ"],
["Alfonso Cuarón","BRU"],["Alejandro González Iñárritu","CRO"],["Pablo Larraín","COR"]];

const GENRES=[["Drama",["CRO","COR","BRU"]],["Comedia",["DIS","SON"]],["Suspenso",["REL"]],["Crimen",["CRO","GOL"]],
["Ciencia ficción",["ARQ"]],["Fantasía",["FOG","SUE"]],["Terror",["CAZ"]],["Romance",["COR"]],["Aventura",["FOG"]],
["Acción",["GOL","ARQ"]],["Animación",["FOG"]],["Bélica",["CEL","CRO"]],["Western",["CEL"]],["Musical",["CEL","COR"]],
["Misterio",["REL","SUE"]],["Documental",["BRU"]]];
