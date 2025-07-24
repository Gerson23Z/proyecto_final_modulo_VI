import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

export default function ProductCard({ img, name, price, _id, stock }) {
  const { addToCart } = useContext(CartContext);

  const imageUrl = img.startsWith('http') ? img : `http://localhost:5000${img}`;

  const handleAddToCart = () => {
    addToCart({ _id, nombre: name, precio: price, imagen: img, stock });
  };

  return (
    <div className="producto">
      <img src={imageUrl} alt={name} />
      <h3>{name}</h3>
      <p>${price} USD</p>
      {stock > 0 ? (
        <button onClick={handleAddToCart}>Agregar al carrito</button>
      ) : (
        <p className="agotado">Agotado</p>
      )}
    </div>
  );
}