const mongoose = require('mongoose');

const clienteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  direccion: { type: String, required: true },
  password: { type: String, required: true },
  tipoCuenta: { type: String, enum: ['cliente', 'admin'], default: 'cliente' },
});

const categoriaSchema = new mongoose.Schema({
  nombre: { type: String, required: true, unique: true },
});

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  precio: { type: Number, required: true, min: 0 },
  imagen: { type: String, required: true },
  categoria: { type: mongoose.Schema.Types.ObjectId, ref: 'Categoria', required: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
});

const ventaSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente', required: true },
  items: [{
    producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
    cantidad: { type: Number, required: true, min: 1 },
  }],
  fecha: { type: Date, default: Date.now },
  total: { type: Number, required: true, min: 0 },
});

module.exports = {
  Cliente: mongoose.model('Cliente', clienteSchema),
  Categoria: mongoose.model('Categoria', categoriaSchema),
  Producto: mongoose.model('Producto', productoSchema),
  Venta: mongoose.model('Venta', ventaSchema),
};