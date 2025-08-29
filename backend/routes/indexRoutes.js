const express = require('express');
const router = express.Router();
const {
  createCliente,
  loginCliente,
  getClientes,
  updateCliente,
  updateOwnProfile,
  getUserProfile,
  deleteCliente,
  createCategoria,
  getCategorias,
  updateCategoria,
  deleteCategoria,
  createProducto,
  updateProducto,
  deleteProducto,
  getProductos,
  processVenta,
  getVentas,
  getUserVentas,
} = require('../controllers/indexControllers');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

// Configuración de Multer para subir imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'Uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `imagen-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
    cb(null, true);
  } else {
    cb(new Error('Formato de archivo no permitido'), false);
  }
};

const upload = multer({ storage, fileFilter });

// Middleware para verificar token JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ mensaje: 'Acceso no autorizado' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, cliente) => {
    if (err) {
      return res.status(403).json({ mensaje: 'Token inválido' });
    }
    req.cliente = cliente;
    next();
  });
};

// Middleware para verificar si es admin
const isAdmin = (req, res, next) => {
  if (req.cliente.tipoCuenta !== 'admin') {
    return res.status(403).json({ mensaje: 'Acceso restringido a administradores' });
  }
  next();
};

// Rutas de clientes
router.post('/clientes', createCliente);
router.get('/clientes', authenticateToken, isAdmin, getClientes);
router.put('/clientes/:id', authenticateToken, isAdmin, updateCliente);
router.put('/perfil', authenticateToken, updateOwnProfile);
router.get('/perfil', authenticateToken, getUserProfile);
router.delete('/clientes/:id', authenticateToken, isAdmin, deleteCliente);

// Rutas de autenticación
router.post('/login', loginCliente);

// Rutas de categorías
router.post('/categorias', authenticateToken, isAdmin, createCategoria);
router.get('/categorias', getCategorias);
router.put('/categorias/:id', authenticateToken, isAdmin, updateCategoria);
router.delete('/categorias/:id', authenticateToken, isAdmin, deleteCategoria);

// Rutas de productos
router.post('/productos', authenticateToken, isAdmin, upload.single('imagen'), createProducto);
router.put('/productos/:id', authenticateToken, isAdmin, upload.single('imagen'), updateProducto);
router.delete('/productos/:id', authenticateToken, isAdmin, deleteProducto);
router.get('/productos', getProductos);

// Rutas de ventas
router.post('/ventas', authenticateToken, processVenta);
router.get('/ventas', authenticateToken, isAdmin, getVentas);
router.get('/mis-compras', authenticateToken, getUserVentas);

module.exports = router;