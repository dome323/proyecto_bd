// CONSULTAS PARA MONGODB COMPASS O MONGOSH
// Base: streaming_nosql | Colección: producciones

db.producciones.find();

db.producciones.find({ fecha_estreno: { $gte: ISODate("2015-01-01"), $lte: ISODate("2023-12-31") } }).sort({ fecha_estreno: 1 });

db.producciones.find().sort({ reproducciones: -1 }).limit(5);

db.producciones.find({ generos: "Ciencia ficción" });

db.producciones.find({ actores: "Leonardo DiCaprio" });

db.producciones.aggregate([
  { $unwind: "$actores" },
  { $group: { _id: "$actores", participaciones: { $sum: 1 }, producciones: { $push: "$nombre" } } },
  { $sort: { participaciones: -1, _id: 1 } }
]);

db.producciones.aggregate([
  { $unwind: "$generos" },
  { $group: { _id: "$generos", total: { $sum: 1 } } },
  { $sort: { total: -1 } }
]);
