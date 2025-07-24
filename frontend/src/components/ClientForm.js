import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ClientForm() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    direccion: '',
    password: '',
    tipoCuenta: 'cliente',
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/clientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        alert(data.mensaje);
        setFormData({ nombre: '', email: '', direccion: '', password: '', tipoCuenta: 'cliente' });
        navigate('/');
      } else {
        alert(data.mensaje);
      }
    } catch (error) {
      alert('Error al conectar con el servidor');
    }
  };

  return (
    <div className="formulario" id="registro">
      <h2>Registro de Cliente</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="nombre"
          placeholder="Nombre completo"
          value={formData.nombre}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Correo electrónico"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="direccion"
          placeholder="Dirección"
          value={formData.direccion}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Contraseña"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <input
          type="hidden"
          name="tipoCuenta"
          value={formData.tipoCuenta}
        />
        <button type="submit">Enviar</button>
      </form>
    </div>
  );
}