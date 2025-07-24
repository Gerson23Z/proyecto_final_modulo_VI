import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import './AdminPanel.css';

export default function ProductManagement() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [productForm, setProductForm] = useState({
    nombre: '',
    precio: '',
    imagen: null,
    imagenUrl: '',
    categoria: '',
    stock: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editProductId, setEditProductId] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.tipoCuenta !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/categorias');
        if (!response.ok) throw new Error('Error al obtener categorías');
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        toast.error(error.message, { autoClose: 3000 });
      }
    };

    const fetchProducts = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/productos');
        if (!response.ok) throw new Error('Error al obtener productos');
        const data = await response.json();
        setProducts(data.products || data);
      } catch (error) {
        toast.error(error.message, { autoClose: 3000 });
      }
    };

    fetchCategories();
    fetchProducts();
  }, [user, navigate]);

  const handleProductChange = (e) => {
    const { name, value, files } = e.target;
    setProductForm({ ...productForm, [name]: files ? files[0] : value });
  };

const handleProductSubmit = async (e) => {
  e.preventDefault();
  try {
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('nombre', productForm.nombre);
    formData.append('precio', productForm.precio);
    formData.append('categoria', productForm.categoria);
    formData.append('stock', Number(productForm.stock));
    if (productForm.imagen) {
      formData.append('imagen', productForm.imagen);
    } else if (productForm.imagenUrl) {
      formData.append('imagenUrl', productForm.imagenUrl);
    } else {
      throw new Error('Se requiere una imagen o URL');
    }

    const url = isEditing
      ? `http://localhost:5000/api/productos/${editProductId}`
      : 'http://localhost:5000/api/productos';
    const method = isEditing ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await response.json();
    if (response.ok) {
      toast.success(data.mensaje, { autoClose: 3000 });
      if (isEditing) {
        setProducts(products.map((p) => (p._id === editProductId ? data.producto : p)));
        setIsEditing(false);
        setEditProductId(null);
      } else {
        setProducts([...products, data.producto]);
      }
      setProductForm({ nombre: '', precio: '', imagen: null, imagenUrl: '', categoria: '', stock: '' });
    } else {
      toast.error(data.mensaje, { autoClose: 3000 });
    }
  } catch (error) {
    toast.error(error.message || 'Error al conectar con el servidor', { autoClose: 3000 });
  }
};

  const handleEditProduct = (product) => {
    setProductForm({
      nombre: product.nombre,
      precio: product.precio,
      imagen: null,
      imagenUrl: product.imagen,
      categoria: product.categoria._id,
      stock: product.stock,
    });
    setIsEditing(true);
    setEditProductId(product._id);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/productos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.mensaje, { autoClose: 3000 });
        setProducts(products.filter((p) => p._id !== id));
      } else {
        toast.error(data.mensaje, { autoClose: 3000 });
      }
    } catch (error) {
      toast.error('Error al conectar con el servidor', { autoClose: 3000 });
    }
  };

  const getImageUrl = (img) => {
    return img.startsWith('http') ? img : `http://localhost:5000${img}`;
  };

  return (
    <div className="admin-panel">
      <h2>Gestión de Productos</h2>
      <Link to="/administrar" className="admin-button">Volver al Panel de Administración</Link>
      <div className="admin-card">
        <h3>{isEditing ? 'Editar Producto' : 'Crear Producto'}</h3>
        <form onSubmit={handleProductSubmit}>
          <label htmlFor="product-nombre">Nombre del producto</label>
          <input
            id="product-nombre"
            type="text"
            name="nombre"
            placeholder="Nombre del producto"
            value={productForm.nombre}
            onChange={handleProductChange}
            required
          />
          <label htmlFor="precio">Precio (USD)</label>
          <input
            id="precio"
            type="number"
            name="precio"
            placeholder="Precio (USD)"
            value={productForm.precio}
            onChange={handleProductChange}
            required
            min="0"
          />
          <label htmlFor="stock">Stock</label>
          <input
            id="stock"
            type="number"
            name="stock"
            placeholder="Stock disponible"
            value={productForm.stock}
            onChange={handleProductChange}
            required
            min="0"
          />
          <label htmlFor="imagen">Imagen</label>
          <input
            id="imagen"
            type="file"
            name="imagen"
            accept="image/jpeg,image/png"
            onChange={handleProductChange}
          />
          <label htmlFor="imagenUrl">O ingrese URL de la imagen</label>
          <input
            id="imagenUrl"
            type="text"
            name="imagenUrl"
            placeholder="URL de la imagen"
            value={productForm.imagenUrl}
            onChange={handleProductChange}
          />
          <label htmlFor="categoria">Categoría</label>
          <select
            id="categoria"
            name="categoria"
            value={productForm.categoria}
            onChange={handleProductChange}
            required
            aria-label="Seleccionar categoría del producto"
          >
            <option value="" disabled>
              Seleccionar categoría
            </option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.nombre}
              </option>
            ))}
          </select>
          <button type="submit">{isEditing ? 'Actualizar' : 'Crear'}</button>
          {isEditing && (
            <button
              type="button"
              onClick={() =>
                setProductForm({ nombre: '', precio: '', imagen: null, imagenUrl: '', categoria: '', stock: '' })
              }
            >
              Cancelar
            </button>
          )}
        </form>
      </div>
      <div className="admin-card">
        <h3>Productos</h3>
        {products.length === 0 ? (
          <p>No hay productos registrados</p>
        ) : (
          <ul>
            {products.map((product) => (
              <li key={product._id} className="product-item">
                <img
                  src={getImageUrl(product.imagen)}
                  alt={product.nombre}
                  style={{ width: '50px', height: '50px', objectFit: 'cover', marginRight: '10px' }}
                />
                <span>
                  {product.nombre} - ${product.precio} ({product.categoria.nombre}) - Stock: {product.stock}
                </span>
                <div>
                  <button onClick={() => handleEditProduct(product)}>Editar</button>
                  <button onClick={() => handleDeleteProduct(product._id)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}