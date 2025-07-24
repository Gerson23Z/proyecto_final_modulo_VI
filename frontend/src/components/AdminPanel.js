import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './AdminPanel.css';

export default function AdminPanel() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user || user.tipoCuenta !== 'admin') {
    navigate('/login');
    return null;
  }

  return (
    <div className="admin-panel">
      <h2>Panel de Administración</h2>
      <div className="admin-card">
        <h3>Ventas</h3>
        <Link to="/administrar/ventas" className="admin-button">Gestionar Ventas</Link>
      </div>
      <div className="admin-card">
        <h3>Usuarios</h3>
        <Link to="/administrar/usuarios" className="admin-button">Gestionar Usuarios</Link>
      </div>
      <div className="admin-card">
        <h3>Categorías</h3>
        <Link to="/administrar/categorias" className="admin-button">Gestionar Categorías</Link>
      </div>
      <div className="admin-card">
        <h3>Productos</h3>
        <Link to="/administrar/productos" className="admin-button">Gestionar Productos</Link>
      </div>
    </div>
  );
}