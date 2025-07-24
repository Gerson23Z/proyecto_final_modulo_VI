import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from './ProductCard';
import debounce from 'lodash.debounce';
import { toast } from 'react-toastify';

export default function SearchProducts() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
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

  const debouncedSearch = useMemo(
    () => debounce((value) => setSearchTerm(value), 300),
    []
  );

  useEffect(() => {
    return () => debouncedSearch.cancel();
  }, [debouncedSearch]);

  const filteredProducts = products.filter((product) =>
    product.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="container">Cargando productos...</div>;
  }

  if (error) {
    return <div className="container" role="alert" aria-live="assertive">Error: {error}</div>;
  }

  return (
    <div className="container">
      <h2>Buscar Productos</h2>
      <div className="search-bar">
        <input
          type="text"
          placeholder="Buscar por nombre del producto..."
          onChange={(e) => debouncedSearch(e.target.value)}
          aria-label="Buscar productos"
        />
      </div>
      <div className="productos">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((p) => (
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
    </div>
  );
}