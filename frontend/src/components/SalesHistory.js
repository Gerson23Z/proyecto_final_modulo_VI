import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import './AdminPanel.css';

export default function SalesHistory() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.tipoCuenta !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchVentas = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/ventas', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.mensaje || 'Error al obtener ventas');
        }
        const data = await response.json();
        setVentas(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error(err.message, { autoClose: 3000 });
      }
    };

    fetchVentas();
  }, [user, navigate]);

  if (loading) {
    return <div className="container">Cargando historial de ventas...</div>;
  }

  if (error) {
    return <div className="container" role="alert">Error: {error}</div>;
  }

  return (
    <div className="admin-panel">
      <h2>Historial de Ventas</h2>
      <Link to="/administrar" className="admin-button">Volver al Panel de Administración</Link>
      {ventas.length === 0 ? (
        <p>No hay ventas registradas</p>
      ) : (
        <div className="sales-list">
          {ventas.map((venta) => (
            <div key={venta._id} className="sale-item">
              <h3>Venta ID: {venta._id}</h3>
              <p><strong>Usuario:</strong> {venta.usuario.nombre} ({venta.usuario.email})</p>
              <p><strong>Fecha:</strong> {new Date(venta.fecha).toLocaleString('es-MX', { timeZone: 'America/Mexico_City' })}</p>
              <p><strong>Total:</strong> ${venta.total.toFixed(2)}</p>
              <h4>Productos:</h4>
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
  );
}