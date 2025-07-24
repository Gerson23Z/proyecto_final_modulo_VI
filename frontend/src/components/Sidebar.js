import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

export default function Sidebar({ isOpen, toggleSidebar }) {
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentCategory = searchParams.get('categoria') || '';

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/categorias');
        if (!response.ok) {
          throw new Error('Error al obtener categorías');
        }
        const data = await response.json();
        setCategories(data);
      } catch (err) {
        toast.error(err.message, { autoClose: 3000 });
      }
    };

    fetchCategories();
  }, []);

  const handleCategoryClick = (categoryId) => {
    console.log('Seleccionando categoría:', categoryId);
    const params = new URLSearchParams(searchParams);
    if (categoryId) {
      params.set('categoria', categoryId);
    } else {
      params.delete('categoria');
    }
    navigate(`${window.location.pathname}?${params.toString()}`);
    toggleSidebar(false);
  };

  const handleClose = () => {
    console.log('Cerrando sidebar desde botón de cierre');
    toggleSidebar(false);
  };

  const handleMouseLeave = () => {
    console.log('Mouse salió de la sidebar, cerrando');
    toggleSidebar(false);
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`} onMouseLeave={handleMouseLeave}>
      <div className="sidebar-header">
        <h3>Categorías</h3>
        <button className="close-sidebar" onClick={handleClose} aria-label="Cerrar menú lateral">
          <i className="fas fa-times"></i>
        </button>
      </div>
      <ul>
        <li>
          <button
            className={`category-button ${currentCategory === '' ? 'active' : ''}`}
            onClick={() => handleCategoryClick('')}
          >
            Todas
          </button>
        </li>
        {categories.map((category) => (
          <li key={category._id}>
            <button
              className={`category-button ${currentCategory === category._id ? 'active' : ''}`}
              onClick={() => handleCategoryClick(category._id)}
            >
              {category.nombre}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}