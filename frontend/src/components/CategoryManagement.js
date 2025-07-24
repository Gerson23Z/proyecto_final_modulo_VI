import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import './AdminPanel.css';

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ nombre: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editCategoryId, setEditCategoryId] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.tipoCuenta !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/categorias', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error('Error al obtener categorías');
        }
        const data = await response.json();
        setCategories(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error(err.message, { autoClose: 3000 });
      }
    };

    fetchCategories();
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const url = isEditing
        ? `http://localhost:5000/api/categorias/${editCategoryId}`
        : 'http://localhost:5000/api/categorias';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success(data.mensaje, { autoClose: 3000 });
        if (isEditing) {
          setCategories(categories.map((c) => (c._id === editCategoryId ? data.categoria : c)));
          setIsEditing(false);
          setEditCategoryId(null);
        } else {
          setCategories([...categories, data.categoria || data]);
        }
        setFormData({ nombre: '' });
      } else {
        toast.error(data.mensaje, { autoClose: 3000 });
      }
    } catch (error) {
      toast.error('Error al conectar con el servidor', { autoClose: 3000 });
    }
  };

  const handleEditCategory = (category) => {
    setFormData({ nombre: category.nombre });
    setIsEditing(true);
    setEditCategoryId(category._id);
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta categoría?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/categorias/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.mensaje, { autoClose: 3000 });
        setCategories(categories.filter((c) => c._id !== id));
      } else {
        toast.error(data.mensaje, { autoClose: 3000 });
      }
    } catch (error) {
      toast.error('Error al conectar con el servidor', { autoClose: 3000 });
    }
  };

  if (loading) {
    return <div className="container">Cargando categorías...</div>;
  }

  if (error) {
    return <div className="container" role="alert" aria-live="polite">Error: {error}</div>;
  }

  return (
    <div className="admin-panel">
      <h2>Gestión de Categorías</h2>
      <Link to="/administrar" className="admin-button">Volver al Panel de Administración</Link>
      <div className="admin-card">
        <h3>{isEditing ? 'Editar Categoría' : 'Crear Categoría'}</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="nombre">Nombre de la Categoría</label>
          <input
            id="nombre"
            type="text"
            name="nombre"
            placeholder="Nombre de la categoría"
            value={formData.nombre}
            onChange={handleChange}
            required
          />
          <button type="submit">{isEditing ? 'Actualizar' : 'Crear'}</button>
          {isEditing && (
            <button
              type="button"
              onClick={() => {
                setFormData({ nombre: '' });
                setIsEditing(false);
                setEditCategoryId(null);
              }}
            >
              Cancelar
            </button>
          )}
        </form>
      </div>
      <div className="admin-card">
        <h3>Categorías</h3>
        {categories.length === 0 ? (
          <p>No hay categorías registradas</p>
        ) : (
          <ul>
            {categories.map((category) => (
              <li key={category._id}>
                <span>{category.nombre}</span>
                <div>
                  <button onClick={() => handleEditCategory(category)}>Editar</button>
                  <button onClick={() => handleDeleteCategory(category._id)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}