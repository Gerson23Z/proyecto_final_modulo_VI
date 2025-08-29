import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import './AdminPanel.css';

export default function UserProfile() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [ventas, setVentas] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    direccion: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const profileResponse = await fetch('http://localhost:5000/api/perfil', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!profileResponse.ok) {
          const errorData = await profileResponse.json();
          throw new Error(errorData.mensaje || 'Error al obtener perfil');
        }
        const profileData = await profileResponse.json();
        setProfile(profileData);
        setFormData({
          nombre: profileData.nombre || '',
          email: profileData.email || '',
          direccion: profileData.direccion || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });

        const ventasResponse = await fetch('http://localhost:5000/api/mis-compras', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!ventasResponse.ok) {
          const errorData = await ventasResponse.json();
          throw new Error(errorData.mensaje || 'Error al obtener historial de compras');
        }
        const ventasData = await ventasResponse.json();
        setVentas(ventasData);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error(err.message, { autoClose: 3000 });
      }
    };

    fetchUserProfile();
  }, [user, navigate]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      toast.error('Las contraseñas nuevas no coinciden', { autoClose: 3000 });
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const updateData = {
        nombre: formData.nombre,
        email: formData.email,
        direccion: formData.direccion,
      };
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.password = formData.newPassword;
      }
      const response = await fetch('http://localhost:5000/api/perfil', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success('Perfil actualizado con éxito', { autoClose: 3000 });
        setProfile(data.cliente);
        setFormData({
          nombre: data.cliente.nombre || '',
          email: data.cliente.email || '',
          direccion: data.cliente.direccion || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setShowPasswordFields(false);
      } else {
        toast.error(data.mensaje, { autoClose: 3000 });
      }
    } catch (error) {
      toast.error('Error al conectar con el servidor', { autoClose: 3000 });
    }
  };

  if (loading) {
    return <div className="container">Cargando perfil...</div>;
  }

  if (error) {
    return <div className="container" role="alert">Error: {error}</div>;
  }

  return (
    <div className="admin-panel">
      <h2>Mi Perfil</h2>
      <div className="admin-card">
        <h3>Editar Perfil</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="nombre">Nombre</label>
          <input
            id="nombre"
            type="text"
            name="nombre"
            placeholder="Nombre"
            value={formData.nombre}
            onChange={handleInputChange}
            required
          />
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Correo electrónico"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
          <label htmlFor="direccion">Dirección</label>
          <input
            id="direccion"
            type="text"
            name="direccion"
            placeholder="Dirección"
            value={formData.direccion}
            onChange={handleInputChange}
            required
          />
          <button
            type="button"
            onClick={() => setShowPasswordFields(!showPasswordFields)}
            className="toggle-password-button"
          >
            {showPasswordFields ? 'Ocultar campos de contraseña' : 'Cambiar contraseña'}
          </button>
          {showPasswordFields && (
            <>
              <label htmlFor="currentPassword">Contraseña Actual</label>
              <input
                id="currentPassword"
                type="password"
                name="currentPassword"
                placeholder="Contraseña actual"
                value={formData.currentPassword}
                onChange={handleInputChange}
                required={formData.newPassword || formData.confirmPassword}
              />
              <label htmlFor="newPassword">Nueva Contraseña</label>
              <input
                id="newPassword"
                type="password"
                name="newPassword"
                placeholder="Nueva contraseña"
                value={formData.newPassword}
                onChange={handleInputChange}
              />
              <label htmlFor="confirmPassword">Confirmar Nueva Contraseña</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                placeholder="Confirmar nueva contraseña"
                value={formData.confirmPassword}
                onChange={handleInputChange}
              />
            </>
          )}
          <button type="submit">Guardar Cambios</button>
        </form>
      </div>
      <div className="admin-card">
        <h3>Historial de Compras</h3>
        {ventas.length === 0 ? (
          <p>No hay compras registradas</p>
        ) : (
          <div className="sales-list">
            {ventas.map((venta) => (
              <div key={venta._id} className="sale-item">
                <h4>Venta ID: {venta._id}</h4>
                <p><strong>Fecha:</strong> {new Date(venta.fecha).toLocaleString('es-MX', { timeZone: 'America/Mexico_City' })}</p>
                <p><strong>Total:</strong> ${venta.total.toFixed(2)}</p>
                <h5>Productos:</h5>
                <ul>
                  {venta.items.map((item, index) => (
                    <li key={index}>
                      {item.producto.nombre} - Cantidad: {item.cantidad} - Precio unitario: ${item.producto.precio.toFixed(2)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}