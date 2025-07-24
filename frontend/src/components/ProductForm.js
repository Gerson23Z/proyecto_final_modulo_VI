import { useState, useContext } from 'react';
     import { AuthContext } from '../context/AuthContext';
     import { useNavigate } from 'react-router-dom';
     import { toast } from 'react-toastify';

     export default function ProductForm() {
       const [formData, setFormData] = useState({
         nombre: '',
         precio: '',
         imagen: '',
         categoria: '',
       });
       const { user } = useContext(AuthContext);
       const navigate = useNavigate();

       const categories = ['Mouse', 'Pantallas', 'Memorias', 'Teclados', 'Otros'];

       const handleChange = (e) => {
         setFormData({ ...formData, [e.target.name]: e.target.value });
       };

       const handleSubmit = async (e) => {
         e.preventDefault();
         try {
           const token = localStorage.getItem('token');
           const response = await fetch('http://localhost:5000/api/productos', {
             method: 'POST',
             headers: {
               'Content-Type': 'application/json',
               Authorization: `Bearer ${token}`,
             },
             body: JSON.stringify(formData),
           });
           const data = await response.json();
           if (response.ok) {
             toast.success(data.mensaje, { autoClose: 3000 });
             setFormData({ nombre: '', precio: '', imagen: '', categoria: '' });
             navigate('/');
           } else {
             toast.error(data.mensaje, { autoClose: 3000 });
           }
         } catch (error) {
           toast.error('Error al conectar con el servidor', { autoClose: 3000 });
         }
       };

       if (!user || user.tipoCuenta !== 'admin') {
         navigate('/login');
         return null;
       }

       return (
         <div className="formulario">
           <h2>Registrar Producto</h2>
           <form onSubmit={handleSubmit}>
             <label htmlFor="nombre">Nombre del producto</label>
             <input
               id="nombre"
               type="text"
               name="nombre"
               placeholder="Nombre del producto"
               value={formData.nombre}
               onChange={handleChange}
               required
             />
             <label htmlFor="precio">Precio (USD)</label>
             <input
               id="precio"
               type="number"
               name="precio"
               placeholder="Precio (USD)"
               value={formData.precio}
               onChange={handleChange}
               required
             />
             <label htmlFor="imagen">URL de la imagen</label>
             <input
               id="imagen"
               type="text"
               name="imagen"
               placeholder="URL de la imagen"
               value={formData.imagen}
               onChange={handleChange}
               required
             />
             <label htmlFor="categoria">Categoría</label>
             <select
               id="categoria"
               name="categoria"
               value={formData.categoria}
               onChange={handleChange}
               required
               aria-label="Seleccionar categoría del producto"
             >
               <option value="" disabled>
                 Seleccionar categoría
               </option>
               {categories.map((category, index) => (
                 <option key={index} value={category}>
                   {category}
                 </option>
               ))}
             </select>
             <button type="submit">Registrar</button>
           </form>
         </div>
       );
     }