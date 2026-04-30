import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, soloAdmin = false }) {
  const token = localStorage.getItem('token');
  const usuarioGuardado = localStorage.getItem('usuario');

  let usuario = null;

  try {
    usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  } catch {
    localStorage.clear();
    return <Navigate to="/" replace />;
  }

  if (!token || !usuario) {
    return <Navigate to="/" replace />;
  }

  if (soloAdmin && usuario.rol !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}