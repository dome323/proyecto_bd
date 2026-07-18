const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'streaming_nosql';
let db;
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

async function connectDB() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(DB_NAME);
  console.log(`Conectado a MongoDB: ${DB_NAME}`);
}
function producciones(){ if(!db) throw new Error('La base de datos no está conectada'); return db.collection('producciones'); }

app.get('/api/estado', async (req,res)=>{try{const total=await producciones().countDocuments();res.json({estado:'OK',base:DB_NAME,coleccion:'producciones',total_documentos:total});}catch(e){res.status(500).json({estado:'ERROR',error:e.message});}});
app.get('/api/producciones', async (req,res)=>{try{res.json(await producciones().find({}).sort({fecha_estreno:-1}).toArray());}catch(e){res.status(500).json({error:e.message});}});
app.get('/api/reportes/periodo', async (req,res)=>{try{const{desde,hasta}=req.query;if(!desde||!hasta)return res.status(400).json({error:'Debe enviar desde y hasta'});res.json(await producciones().find({fecha_estreno:{$gte:new Date(desde),$lte:new Date(hasta)}}).sort({fecha_estreno:1}).toArray());}catch(e){res.status(500).json({error:e.message});}});
app.get('/api/reportes/mas-reproducidas', async (req,res)=>{try{const limite=Number(req.query.limite||5);res.json(await producciones().find({}).sort({reproducciones:-1}).limit(limite).toArray());}catch(e){res.status(500).json({error:e.message});}});
app.get('/api/reportes/genero/:genero', async (req,res)=>{try{const genero=req.params.genero;res.json(await producciones().find({ generos: { $regex: genero, $options: 'i' } }).sort({reproducciones:-1}).toArray());}catch(e){res.status(500).json({error:e.message});}});
app.get('/api/reportes/actor/:actor', async (req,res)=>{try{const actor=req.params.actor;res.json(await producciones().find({actores:{$regex:actor,$options:'i'}}).sort({reproducciones:-1}).toArray());}catch(e){res.status(500).json({error:e.message});}});
app.get('/api/reportes/actores-participaciones', async (req,res)=>{try{res.json(await producciones().aggregate([{$unwind:'$actores'},{$group:{_id:'$actores',participaciones:{$sum:1},producciones:{$push:'$nombre'}}},{$sort:{participaciones:-1,_id:1}}]).toArray());}catch(e){res.status(500).json({error:e.message});}});
connectDB().then(()=>app.listen(PORT,()=>console.log(`Servidor iniciado en http://localhost:${PORT}`))).catch(e=>{console.error('Error conectando a MongoDB:',e.message);process.exit(1);});
