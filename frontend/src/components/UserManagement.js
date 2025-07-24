import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import './AdminPanel.css';
export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    direccion: '',
    password: '',
    tipoCuenta: 'cliente',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.tipoCuenta !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/clientes', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error('Error al obtener usuarios');
        }
        const data = await response.json();
        setUsers(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error(err.message, { autoClose: 3000 });
      }
    };

    fetchUsers();
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const url = isEditing
        ? `http://localhost:5000/api/clientes/${editUserId}`
        : 'http://localhost:5000/api/clientes';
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
          setUsers(users.map((u) => (u._id === editUserId ? data.cliente : u)));
          setIsEditing(false);
          setEditUserId(null);
        } else {
          setUsers([...users, data]);
        }
        setFormData({ nombre: '', email: '', direccion: '', password: '', tipoCuenta: 'cliente' });
      } else {
        toast.error(data.mensaje, { autoClose: 3000 });
      }
    } catch (error) {
      toast.error('Error al conectar con el servidor', { autoClose: 3000 });
    }
  };

  const handleEditUser = (user) => {
    setFormData({
      nombre: user.nombre,
      email: user.email,
      direccion: user.direccion,
      password: '',
      tipoCuenta: user.tipoCuenta,
    });
    setIsEditing(true);
    setEditUserId(user._id);
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este usuario?')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/clientes/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.mensaje, { autoClose: 3000 });
        setUsers(users.filter((u) => u._id !== id));
      } else {
        toast.error(data.mensaje, { autoClose: 3000 });
      }
    } catch (error) {
      toast.error('Error al conectar con el servidor', { autoClose: 3000 });
    }
  };

  if (loading) {
    return <div className="container">Cargando usuarios...</div>;
  }

  if (error) {
    return <div className="container" role="alert" aria-live="polite">Error: {error}</div>;
  }

  return (
    <div className="admin-panel">
      <h2>Gestión de Usuarios</h2>
      <Link to="/administrar" className="admin-button">Volver al Panel de Administración</Link>
      <div className="admin-card">
        <h3>{isEditing ? 'Editar Usuario' : 'Crear Usuario'}</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            type="text"
            name="nombre"
            placeholder="Nombre completo"
            value={formData.nombre}
            onChange={handleChange}
            required
          />
          <label htmlFor="email">Correo Electrónico</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Correo electrónico"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <label htmlFor="direccion">Dirección</label>
          <input
            id="direccion"
            type="text"
            name="direccion"
            placeholder="Dirección"
            value={formData.direccion}
            onChange={handleChange}
            required
          />
          <label htmlFor="password">{isEditing ? 'Nueva Contraseña (opcional)' : 'Contraseña'}</label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder={isEditing ? 'Dejar en blanco para no cambiar' : 'Contraseña'}
            value={formData.password}
            onChange={handleChange}
            required={!isEditing}
          />
          <label htmlFor="tipoCuenta">Tipo de Cuenta</label>
          <select
            id="tipoCuenta"
            name="tipoCuenta"
            value={formData.tipoCuenta}
            onChange={handleChange}
            required
            aria-label="Seleccionar tipo de cuenta"
          >
            <option value="cliente">Cliente</option>
            <option value="admin">Administrador</option>
          </select>
          <button type="submit">{isEditing ? 'Actualizar' : 'Crear'}</button>
          {isEditing && (
            <button
              type="button"
              onClick={() =>
                setFormData({ nombre: '', email: '', direccion: '', password: '', tipoCuenta: 'cliente' })
              }
            >
              Cancelar
            </button>
          )}
        </form>
      </div>
      <div className="admin-card">
        <h3>Usuarios</h3>
        {users.length === 0 ? (
          <p>No hay usuarios registrados</p>
        ) : (
          <ul>
            {users.map((user) => (
              <li key={user._id}>
                <span>
                  {user.nombre} ({user.email}) - {user.tipoCuenta}
                </span>
                <div>
                  <button onClick={() => handleEditUser(user)}>Editar</button>
                  <button onClick={() => handleDeleteUser(user._id)}>Eliminar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}