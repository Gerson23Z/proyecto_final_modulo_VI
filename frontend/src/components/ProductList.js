import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from './ProductCard';
import { toast } from 'react-toastify';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const categoria = searchParams.get('categoria') || '';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const url = `http://localhost:5000/api/productos${categoria ? `?categoria=${encodeURIComponent(categoria)}` : ''}`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Error al obtener los productos');
        }
        const data = await response.json();
        setProducts(data.products || data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error(err.message, { autoClose: 3000 });
      }
    };

    fetchProducts();
  }, [categoria]);

  if (loading) {
    return <div className="container">Cargando productos...</div>;
  }

  if (error) {
    return <div className="container" role="alert" aria-live="assertive">Error: {error}</div>;
  }

  return (
    <div className="productos">
      {products.length > 0 ? (
        products.map((p) => (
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
        <div role="alert">No se encontraron productos</div>
      )}
    </div>
  );
}