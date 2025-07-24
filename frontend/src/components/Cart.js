import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, getTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const handleProcessSale = async () => {
    if (!user) {
      toast.error('Debes iniciar sesión para procesar la venta', { autoClose: 3000 });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/ventas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cartItems.map(item => ({
            _id: item._id,
            cantidad: item.quantity,
          })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || 'Error al procesar la venta');
      }

      const data = await response.json();
      toast.success(data.mensaje || 'Venta procesada con éxito', { autoClose: 3000 });
      clearCart();
    } catch (err) {
      toast.error(err.message || 'Error al procesar la venta', { autoClose: 3000 });
    }
  };

  const getImageUrl = (img) => {
    return img.startsWith('http') ? img : `http://localhost:5000${img}`;
  };

  const handleQuantityChange = (id, quantity) => {
    const item = cartItems.find(item => item._id === id);
    if (quantity > item.stock) {
      toast.error(`No hay suficiente stock para ${item.nombre}. Stock disponible: ${item.stock}`, { autoClose: 3000 });
      return;
    }
    if (quantity < 1) return;
    updateQuantity(id, quantity);
  };

  return (
    <div className="carrito">
      <h2>Carrito de Compras</h2>
      {cartItems.length === 0 ? (
        <p>El carrito está vacío</p>
      ) : (
        <>
          {cartItems.map((item) => (
            <div key={item._id} className="carrito-item">
              <img src={getImageUrl(item.imagen)} alt={item.nombre} />
              <div>
                <h3>{item.nombre}</h3>
                <p>Precio: ${item.precio}</p>
                <p>Stock disponible: {item.stock}</p>
                <p>
                  Cantidad:
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(item._id, parseInt(e.target.value))}
                    min="1"
                    max={item.stock}
                  />
                  {item.stock === 0 && <span className="agotado">Agotado</span>}
                </p>
                <button onClick={() => removeFromCart(item._id)}>Eliminar</button>
              </div>
            </div>
          ))}
          <div className="carrito-total">
            Total: ${getTotal().toFixed(2)}
          </div>
          <button className="process-sale-button" onClick={handleProcessSale}>
            Procesar Venta
          </button>
        </>
      )}
    </div>
  );
}