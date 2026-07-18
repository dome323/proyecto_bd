const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const { MongoClient } = require('mongodb');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'streaming_nosql';
const docs = [
{tipo:'pelicula',nombre:'Interstellar',generos:['Ciencia ficción','Drama'],fecha_estreno:new Date('2014-11-07'),duracion_min:169,premios:['Oscar a mejores efectos visuales'],reproducciones:2500000,actores:['Matthew McConaughey','Anne Hathaway','Jessica Chastain']},
{tipo:'pelicula',nombre:'Inception',generos:['Ciencia ficción','Acción'],fecha_estreno:new Date('2010-07-16'),duracion_min:148,premios:['Oscar a mejor fotografía','Oscar a mejores efectos visuales'],reproducciones:3100000,actores:['Leonardo DiCaprio','Joseph Gordon-Levitt','Tom Hardy']},
{tipo:'pelicula',nombre:'El viaje de Chihiro',generos:['Animación','Fantasía'],fecha_estreno:new Date('2001-07-20'),duracion_min:125,premios:['Oscar a mejor película animada'],reproducciones:1900000,actores:['Rumi Hiiragi','Miyu Irino']},
{tipo:'serie',nombre:'Stranger Things',generos:['Ciencia ficción','Suspenso'],fecha_estreno:new Date('2016-07-15'),temporadas:4,episodios_por_temporada:[8,9,8,9],premios:['Premios Emmy'],reproducciones:5000000,actores:['Millie Bobby Brown','Finn Wolfhard','David Harbour']},
{tipo:'serie',nombre:'Breaking Bad',generos:['Drama','Crimen'],fecha_estreno:new Date('2008-01-20'),temporadas:5,episodios_por_temporada:[7,13,13,13,16],premios:['Premios Emmy','Golden Globe'],reproducciones:4800000,actores:['Bryan Cranston','Aaron Paul','Anna Gunn']},
{tipo:'serie',nombre:'Dark',generos:['Ciencia ficción','Misterio'],fecha_estreno:new Date('2017-12-01'),temporadas:3,episodios_por_temporada:[10,8,8],premios:['Premios Grimme'],reproducciones:2300000,actores:['Louis Hofmann','Lisa Vicari','Andreas Pietschmann']},
{tipo:'pelicula',nombre:'The Dark Knight',generos:['Acción','Crimen','Drama'],fecha_estreno:new Date('2008-07-18'),duracion_min:152,premios:['Oscar a mejor actor de reparto'],reproducciones:4200000,actores:['Christian Bale','Heath Ledger','Gary Oldman']},
{tipo:'pelicula',nombre:'Titanic',generos:['Drama','Romance'],fecha_estreno:new Date('1997-12-19'),duracion_min:195,premios:['Oscar a mejor película','Oscar a mejor director'],reproducciones:3600000,actores:['Leonardo DiCaprio','Kate Winslet','Billy Zane']},
{tipo:'serie',nombre:'The Crown',generos:['Drama','Historia'],fecha_estreno:new Date('2016-11-04'),temporadas:6,episodios_por_temporada:[10,10,10,10,10,10],premios:['Golden Globe','Premios Emmy'],reproducciones:2100000,actores:['Claire Foy','Olivia Colman','Imelda Staunton']},
{tipo:'serie',nombre:'The Last of Us',generos:['Drama','Aventura'],fecha_estreno:new Date('2023-01-15'),temporadas:1,episodios_por_temporada:[9],premios:['Premios Emmy'],reproducciones:3900000,actores:['Pedro Pascal','Bella Ramsey']},
{tipo:'pelicula',nombre:'Avatar',generos:['Ciencia ficción','Aventura'],fecha_estreno:new Date('2009-12-18'),duracion_min:162,premios:['Oscar a mejores efectos visuales'],reproducciones:4500000,actores:['Sam Worthington','Zoe Saldaña','Sigourney Weaver']},
{tipo:'pelicula',nombre:'La La Land',generos:['Musical','Romance','Drama'],fecha_estreno:new Date('2016-12-09'),duracion_min:128,premios:['Oscar a mejor fotografía','Oscar a mejor actriz'],reproducciones:1500000,actores:['Ryan Gosling','Emma Stone']},
{tipo:'serie',nombre:'Game of Thrones',generos:['Fantasía','Drama','Aventura'],fecha_estreno:new Date('2011-04-17'),temporadas:8,episodios_por_temporada:[10,10,10,10,10,10,7,6],premios:['Premios Emmy'],reproducciones:5200000,actores:['Emilia Clarke','Kit Harington','Peter Dinklage']},
{tipo:'pelicula',nombre:'Dune',generos:['Ciencia ficción','Aventura'],fecha_estreno:new Date('2021-10-22'),duracion_min:155,premios:['Oscar a mejor sonido','Oscar a mejores efectos visuales'],reproducciones:3300000,actores:['Timothée Chalamet','Rebecca Ferguson','Zendaya']},
{tipo:'serie',nombre:'Wednesday',generos:['Comedia','Misterio','Fantasía'],fecha_estreno:new Date('2022-11-23'),temporadas:1,episodios_por_temporada:[8],premios:['Nominaciones Golden Globe'],reproducciones:4100000,actores:['Jenna Ortega','Gwendoline Christie','Catherine Zeta-Jones']}
];
async function seed(){const client=new MongoClient(MONGODB_URI);try{await client.connect();const col=client.db(DB_NAME).collection('producciones');await col.deleteMany({});await col.insertMany(docs);await col.createIndex({nombre:1});await col.createIndex({generos:1});await col.createIndex({actores:1});await col.createIndex({fecha_estreno:1});await col.createIndex({reproducciones:-1});console.log(`✅ Base creada: ${DB_NAME}`);console.log('✅ Colección creada: producciones');console.log(`✅ Documentos insertados: ${await col.countDocuments()}`);console.log('✅ Índices creados correctamente');}catch(e){console.error('❌ Error cargando datos:',e.message);process.exit(1);}finally{await client.close();}} seed();
