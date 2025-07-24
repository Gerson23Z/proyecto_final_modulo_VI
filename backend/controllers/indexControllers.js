const { Cliente, Categoria, Producto, Venta } = require('../models/indexModels');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs').promises;
const path = require('path');

const createCliente = async (req, res) => {
  try {
    const { nombre, email, direccion, password, tipoCuenta } = req.body;
    const clienteExistente = await Cliente.findOne({ email });
    if (clienteExistente) {
      return res.status(400).json({ mensaje: 'El cliente ya existe' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const cliente = new Cliente({ nombre, email, direccion, password: hashedPassword, tipoCuenta });
    await cliente.save();
    res.status(201).json({ mensaje: 'Cliente creado con éxito', cliente });
  } catch (error) {
    console.error('Error al crear cliente:', error);
    res.status(500).json({ mensaje: 'Error al crear cliente' });
  }
};

const loginCliente = async (req, res) => {
  try {
    const { email, password } = req.body;
    const cliente = await Cliente.findOne({ email });
    if (!cliente) {
      return res.status(400).json({ mensaje: 'Credenciales inválidas' });
    }
    const isMatch = await bcrypt.compare(password, cliente.password);
    if (!isMatch) {
      return res.status(400).json({ mensaje: 'Credenciales inválidas' });
    }
    const token = jwt.sign(
      { id: cliente._id, nombre: cliente.nombre, tipoCuenta: cliente.tipoCuenta },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ mensaje: 'Inicio de sesión exitoso', token, nombre: cliente.nombre, tipoCuenta: cliente.tipoCuenta });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    res.status(500).json({ mensaje: 'Error al iniciar sesión' });
  }
};

const getClientes = async (req, res) => {
  try {
    const clientes = await Cliente.find();
    res.json(clientes);
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({ mensaje: 'Error al obtener clientes' });
  }
};

const updateCliente = async (req, res) => {
  try {
    const { nombre, email, direccion, password, tipoCuenta } = req.body;
    const updateData = { nombre, email, direccion, tipoCuenta };
    if (password && password.trim()) {
      updateData.password = await bcrypt.hash(password, 10);
    }
    const cliente = await Cliente.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!cliente) {
      return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    }
    res.json({ mensaje: 'Cliente actualizado con éxito', cliente });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    res.status(500).json({ mensaje: 'Error al actualizar cliente' });
  }
};

const deleteCliente = async (req, res) => {
  try {
    const cliente = await Cliente.findByIdAndDelete(req.params.id);
    if (!cliente) {
      return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    }
    res.json({ mensaje: 'Cliente eliminado con éxito' });
  } catch (error) {
    console.error('Error al eliminar cliente:', error);
    res.status(500).json({ mensaje: 'Error al eliminar cliente' });
  }
};

const createCategoria = async (req, res) => {
  try {
    const { nombre } = req.body;
    const categoriaExistente = await Categoria.findOne({ nombre });
    if (categoriaExistente) {
      return res.status(400).json({ mensaje: 'La categoría ya existe' });
    }
    const categoria = new Categoria({ nombre });
    await categoria.save();
    res.status(201).json({ mensaje: 'Categoría creada con éxito', categoria });
  } catch (error) {
    console.error('Error al crear categoría:', error);
    res.status(500).json({ mensaje: 'Error al crear categoría' });
  }
};

const getCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.find();
    res.json(categorias);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({ mensaje: 'Error al obtener categorías' });
  }
};

const updateCategoria = async (req, res) => {
  try {
    const { nombre } = req.body;
    const categoria = await Categoria.findByIdAndUpdate(req.params.id, { nombre }, { new: true });
    if (!categoria) {
      return res.status(404).json({ mensaje: 'Categoría no encontrada' });
    }
    res.json({ mensaje: 'Categoría actualizada con éxito', categoria });
  } catch (error) {
    console.error('Error al actualizar categoría:', error);
    res.status(500).json({ mensaje: 'Error al actualizar categoría' });
  }
};

const deleteCategoria = async (req, res) => {
  try {
    const categoria = await Categoria.findByIdAndDelete(req.params.id);
    if (!categoria) {
      return res.status(404).json({ mensaje: 'Categoría no encontrada' });
    }
    res.json({ mensaje: 'Categoría eliminada con éxito' });
  } catch (error) {
    console.error('Error al eliminar categoría:', error);
    res.status(500).json({ mensaje: 'Error al eliminar categoría' });
  }
};

const createProducto = async (req, res) => {
  try {
    const { nombre, precio, categoria, stock } = req.body;

    const stockNumber = Number(stock);
    if (isNaN(stockNumber) || stockNumber < 0) {
      return res.status(400).json({ mensaje: 'El stock debe ser un número válido mayor o igual a 0' });
    }

    let imagen = '';
    if (req.file) {
      imagen = `/uploads/${req.file.filename}`;
    } else if (req.body.imagenUrl) {
      imagen = req.body.imagenUrl;
    } else {
      return res.status(400).json({ mensaje: 'Se requiere una imagen o URL' });
    }
    const productoExistente = await Producto.findOne({ nombre });
    if (productoExistente) {
      return res.status(400).json({ mensaje: 'El producto ya existe' });
    }
    const producto = new Producto({ nombre, precio, imagen, categoria, stock: stockNumber });
    await producto.save();
    res.status(201).json({ mensaje: 'Producto creado con éxito', producto });
  } catch (error) {
    console.error('Error al crear producto:', error);
    res.status(500).json({ mensaje: 'Error al crear producto' });
  }
};

const getProductos = async (req, res) => {
  try {
    const { categoria, page = 1, limit = 10, search } = req.query;
    const query = {};
    if (categoria) query.categoria = categoria;
    if (search) query.nombre = { $regex: search, $options: 'i' };
    const skip = (page - 1) * limit;
    const productos = await Producto.find(query).populate('categoria').skip(skip).limit(parseInt(limit));
    const total = await Producto.countDocuments(query);
    res.json({ products: productos, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    res.status(500).json({ mensaje: 'Error al obtener productos' });
  }
};

const updateProducto = async (req, res) => {
  try {
    const { nombre, precio, categoria, stock } = req.body;
    let updateData = { nombre, precio, categoria, stock };
    if (req.file) {
      updateData.imagen = `/uploads/${req.file.filename}`;
      const producto = await Producto.findById(req.params.id);
      if (producto && producto.imagen.startsWith('/uploads/')) {
        try {
          await fs.unlink(path.join(__dirname, '..', producto.imagen));
        } catch (err) {
          console.error('Error al eliminar imagen antigua:', err);
        }
      }
    } else if (req.body.imagenUrl) {
      updateData.imagen = req.body.imagenUrl;
    }
    const producto = await Producto.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json({ mensaje: 'Producto actualizado con éxito', producto });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ mensaje: 'Error al actualizar producto' });
  }
};

const deleteProducto = async (req, res) => {
  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    if (producto.imagen.startsWith('/uploads/')) {
      try {
        await fs.unlink(path.join(__dirname, '..', producto.imagen));
      } catch (err) {
        console.error('Error al eliminar imagen:', err);
      }
    }
    res.json({ mensaje: 'Producto eliminado con éxito' });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ mensaje: 'Error al eliminar producto' });
  }
};

const processVenta = async (req, res) => {
  try {
    const { items } = req.body;
    let total = 0;
    const productos = await Producto.find({ _id: { $in: items.map(item => item._id) } });
    for (const item of items) {
      const producto = productos.find(p => p._id.toString() === item._id);
      if (!producto) {
        return res.status(404).json({ mensaje: `Producto con ID ${item._id} no encontrado` });
      }
      if (producto.stock < item.cantidad) {
        return res.status(400).json({ mensaje: `Stock insuficiente para ${producto.nombre}` });
      }
      total += producto.precio * item.cantidad;
    }
    const venta = new Venta({
      usuario: req.cliente.id,
      items: items.map(item => ({ producto: item._id, cantidad: item.cantidad })),
      total,
    });
    await venta.save();
    for (const item of items) {
      await Producto.findByIdAndUpdate(item._id, { $inc: { stock: -item.cantidad } });
    }
    res.status(201).json({ mensaje: 'Venta procesada con éxito', venta });
  } catch (error) {
    console.error('Error al procesar venta:', error);
    res.status(500).json({ mensaje: 'Error al procesar venta' });
  }
};

const getVentas = async (req, res) => {
  try {
    const ventas = await Venta.find().populate('usuario').populate('items.producto');
    res.json(ventas);
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    res.status(500).json({ mensaje: 'Error al obtener ventas' });
  }
};

module.exports = {
  createCliente,
  loginCliente,
  getClientes,
  updateCliente,
  deleteCliente,
  createCategoria,
  getCategorias,
  updateCategoria,
  deleteCategoria,
  createProducto,
  getProductos,
  updateProducto,
  deleteProducto,
  processVenta,
  getVentas,
};