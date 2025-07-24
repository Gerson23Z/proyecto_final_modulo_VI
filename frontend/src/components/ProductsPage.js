import { useState, useEffect } from 'react';
import ProductCard from './ProductCard';

export default function ProductsPage() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/productos');
        if (!response.ok) {
          throw new Error('Error al obtener los productos');
        }
        const data = await response.json();
        setProductos(data.products || data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProductos();
  }, []);

  if (loading) {
    return <div className="container">Cargando productos...</div>;
  }

  if (error) {
    return <div className="container" role="alert" aria-live="assertive">Error: {error}</div>;
  }

  return (
    <div className="container">
      <h2>Nuestros Productos</h2>
      <div className="productos">
        {productos.length > 0 ? (
          productos.map((p) => (
            <ProductCard
              key={p._id}
              _id={p._id}
              img={p.imagen}
              name={p.nombre}
              price={p.precio}
              stock={p.stock}
            />
          ))
        ) : (
          <div>No hay productos disponibles</div>
        )}
      </div>
    </div>
  );
}