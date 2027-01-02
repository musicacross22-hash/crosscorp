// Banco de palabras: por categoría, [fácil, normal, difícil]
const BANCO = {
"Cultura general": [
"Sol,Luna,Libro,Escuela,Dinero,Música,Bandera,Reloj,Mapa,Navidad,Cumpleaños,Doctor,Fútbol,Playa,Volcán,Internet",
"Democracia,Terremoto,Pirámide,Olimpiadas,Museo,Vacuna,Eclipse,Inflación,Constitución,Satélite,Dinosaurio,Carnaval,Brújula,Imprenta,Gravedad,Censo",
"Fotosíntesis,Renacimiento,Algoritmo,Diplomacia,Equinoccio,Monopolio,Arqueología,Filosofía,Metáfora,Genoma,Solsticio,Burocracia,Paradoja,Feudalismo,Entropía,Notario"],
"Animales": [
"Perro,Gato,León,Elefante,Vaca,Caballo,Pollo,Cerdo,Conejo,Tigre,Mono,Pez,Pato,Oso,Serpiente,Jirafa",
"Pingüino,Delfín,Canguro,Murciélago,Camello,Pulpo,Cóndor,Hipopótamo,Cocodrilo,Koala,Lobo,Búho,Tiburón,Camaleón,Ardilla,Flamenco",
"Ornitorrinco,Pudú,Axolote,Armadillo,Suricata,Manatí,Huemul,Mantarraya,Tapir,Hiena,Narval,Perezoso,Chinchilla,Quirquincho,Medusa,Mapache"],
"Comida": [
"Pizza,Hamburguesa,Completo,Helado,Pan,Arroz,Huevo,Queso,Chocolate,Empanada,Plátano,Papas fritas,Torta,Sopa,Pollo asado,Palta",
"Sushi,Cazuela,Sopaipilla,Lasaña,Ceviche,Pastel de choclo,Panqueque,Manjar,Humita,Taco,Churrasco,Mayonesa,Porotos,Kuchen,Mote con huesillos,Choripán",
"Milcao,Curanto,Risotto,Guacamole,Wasabi,Alcachofa,Merengue,Charquicán,Cochayuyo,Hummus,Calzones rotos,Prietas,Chapalele,Ratatouille,Pebre,Trufa"],
"Países y ciudades": [
"Chile,Argentina,Brasil,México,Perú,España,Francia,China,Japón,Italia,Santiago,Nueva York,París,Londres,Roma,Concepción",
"Colombia,Alemania,Egipto,Australia,Canadá,Rusia,India,Cuba,Valparaíso,Viña del Mar,Tokio,Buenos Aires,Las Vegas,Venecia,Coronel,Rapa Nui",
"Islandia,Mongolia,Marruecos,Vietnam,Madagascar,Noruega,Nepal,Estambul,Dubái,Praga,Montevideo,La Paz,Singapur,Puerto Williams,Chañaral,Kioto"],
"Videojuegos": [
"Minecraft,Mario Bros,Fortnite,FIFA,Pac-Man,Tetris,Roblox,GTA,Sonic,Free Fire,Pokémon,Among Us,Candy Crush,PlayStation,Nintendo,Call of Duty",
"League of Legends,Zelda,Valorant,Clash Royale,The Sims,Mortal Kombat,Mario Kart,Rocket League,Resident Evil,God of War,Counter-Strike,Fall Guys,Street Fighter,Xbox,Halo,Dota",
"Hollow Knight,Elden Ring,Stardew Valley,Cuphead,Half-Life,Portal,Celeste,Dark Souls,Terraria,Metal Gear,Silent Hill,Bioshock,Undertale,Crash Bandicoot,Diablo,Age of Empires"],
"Películas y series": [
"Titanic,Shrek,Toy Story,Harry Potter,Avatar,Los Simpson,Frozen,Spiderman,Batman,El Rey León,Star Wars,Buscando a Nemo,El Chavo del 8,Jurassic Park,Coco,Rápidos y Furiosos",
"Breaking Bad,La Casa de Papel,Stranger Things,El Juego del Calamar,Friends,Matrix,Rocky,Joker,Merlina,The Office,31 minutos,Game of Thrones,Interestelar,Volver al Futuro,Intensamente,Los Venegas",
"El Padrino,Inception,Dark,Black Mirror,El Resplandor,Parásitos,Machuca,Pulp Fiction,Forrest Gump,Peaky Blinders,Amélie,El Club de la Pelea,Chernobyl,Severance,Gladiador,Whiplash"],
"Famosos": [
"Lionel Messi,Cristiano Ronaldo,Michael Jackson,Shakira,Bad Bunny,Alexis Sánchez,Don Francisco,Taylor Swift,Arturo Vidal,Daddy Yankee,Neymar,Madonna,Will Smith,Jackie Chan,Karol G,Elon Musk",
"Pedro Pascal,Mon Laferte,Bob Marley,Freddie Mercury,Albert Einstein,Leonardo DiCaprio,Gary Medel,Myriam Hernández,Keanu Reeves,Rihanna,Kramer,Mike Tyson,Usain Bolt,Frida Kahlo,Michael Jordan,Rosalía",
"Gabriela Mistral,Pablo Neruda,Stephen Hawking,Quentin Tarantino,Marie Curie,Salvador Dalí,Violeta Parra,Nikola Tesla,Serena Williams,Alfred Hitchcock,Charles Chaplin,Nicanor Parra,David Bowie,Isaac Newton,Marcelo Ríos,Björk"],
"Objetos cotidianos": [
"Silla,Mesa,Celular,Cuchara,Cama,Zapato,Lápiz,Llave,Vaso,Espejo,Televisor,Mochila,Cepillo de dientes,Control remoto,Puerta,Paraguas",
"Cargador,Enchufe,Almohada,Tijeras,Escoba,Refrigerador,Hervidor,Audífonos,Billetera,Toalla,Sacacorchos,Ventilador,Microondas,Encendedor,Guatero,Perchero",
"Dedal,Embudo,Alargador,Pinza para la ropa,Abrelatas,Rallador,Timbre,Felpudo,Calzador,Grapadora,Destornillador,Colador,Termómetro,Sacapuntas,Candado,Cortaúñas"],
"Personajes": [
"Mickey Mouse,Superman,Pikachu,Bob Esponja,Homero Simpson,Santa Claus,Drácula,Pinocho,Cenicienta,Goku,Barbie,Hulk,El Grinch,Peppa Pig,Condorito,Iron Man",
"Sherlock Holmes,Darth Vader,Jack Sparrow,Gokú Black,Naruto,Patricio Estrella,Tulio Triviño,Juan Carlos Bodoque,Deadpool,El Chapulín Colorado,Mafalda,Gollum,Woody,Maléfica,Thor,Kratos",
"Don Quijote,Frankenstein,Hannibal Lecter,Willy Wonka,Beetlejuice,Totoro,Papelucho,Moby Dick,Robin Hood,Forrest Gump,Thanos,Levi Ackerman,Walter White,Cruella,Zorro,Quasimodo"],
"Picante / adultos": [
"Beso,Motel,Condón,Ex,Resaca,Copete,Carrete,Tanga,Cita a ciegas,Piscola,Striptease,Luna de miel,Coqueteo,Soltería,Celos,Chupón",
"Tinder,Amigo con ventaja,Caña,Infidelidad,Lencería,Despedida de soltero,Nudista,Jacuzzi,Pololo tóxico,Vaca en el carrete,Previa,Terremoto (trago),Bajón,Sugar daddy,Mensaje borracho,Caminata de la vergüenza",
"Afrodisíaco,Fetiche,Poliamor,Kamasutra,Ghosting,Seducción,Voyerista,Amor platónico,Relación abierta,Fantasía,Feromonas,Libido,Amante,Destilado,Barman,Mala copa"]
};
