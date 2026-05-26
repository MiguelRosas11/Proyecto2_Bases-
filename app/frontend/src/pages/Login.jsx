import { useState } from 'react';
import { fetchAPI } from '../api/api';
import { rutaInicialPorRol } from '../utils/roles';
import '../styles/auth.css';

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const data = await fetchAPI('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ correo, password })
      });

      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      window.location.href = rutaInicialPorRol(data.usuario.rol);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <h1>TiendaFlow</h1>
          <p>Inicia sesión para continuar</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form className="login-form" onSubmit={handleLogin}>

          <div className="form-group">
            <label>Correo</label>
            <input
              type="email"
              placeholder="admin@tienda.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input
              type="password"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="primary-button" type="submit">
            Entrar
          </button>

        </form>

        <div className="login-footer">
          Sistema de gestión de tienda
        </div>

      </div>
    </div>
  );
}
