import { Navigate } from 'react-router-dom';
import { rutaInicialPorRol } from '../utils/roles';

export default function ProtectedRoute({ children, roles = [] }) {
  const token = localStorage.getItem('token');
  const usuarioGuardado = localStorage.getItem('usuario');

  let usuario;

  try {
    usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  } catch {
    localStorage.clear();
    return <Navigate to="/" replace />;
  }

  if (!token || !usuario) {
    return <Navigate to="/" replace />;
  }

  if (roles.length > 0 && !roles.includes(usuario.rol)) {
    return <Navigate to={rutaInicialPorRol(usuario.rol)} replace />;
  }

  return children;
}
