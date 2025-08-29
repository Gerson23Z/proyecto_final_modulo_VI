import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Header({ toggleSidebar }) {
  const { user, logout } = useContext(AuthContext);
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();

  const itemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const handleHamburgerClick = () => {
    console.log('Clic en hamburguesa, toggling sidebar');
    toggleSidebar();
  };

  const handleMouseEnter = () => {
    console.log('Mouse sobre hamburguesa, abriendo sidebar');
    toggleSidebar(true);
  };

  return (
    <header>
      <button
        className="hamburger"
        onClick={handleHamburgerClick}
        onMouseEnter={handleMouseEnter}
        aria-label="Abrir o cerrar menú lateral"
      >
        <i className="fas fa-bars"></i>
      </button>
      <div className="logo-container">
        <img src="/images/logo.jpg" alt="Tech Technology Logo" style={{ height: '80px' }} />
        <h1 className="logo-text">Tech Technology</h1>
      </div>
      <nav>
        <Link to="/">Inicio</Link>
        <Link to="/buscar">Buscar</Link>
        <Link to="/productos">Productos</Link>
        {!user && <Link to="/login">Iniciar Sesión</Link>}
        <Link to="/registro">Registro</Link>
        {user && user.tipoCuenta === 'admin' && (
          <Link to="/administrar">Administrar</Link>
        )}
        <Link to="/carrito">Carrito ({itemCount})</Link>
        {user && (
          <>
            <span>Bienvenido, {user.nombre}</span>
            <Link to="/perfil">Mi Perfil</Link>
            <button onClick={() => logout(navigate)}>Cerrar Sesión</button>
          </>
        )}
      </nav>
    </header>
  );
}