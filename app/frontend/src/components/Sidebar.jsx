import { NavLink } from 'react-router-dom';

export default function Sidebar({ open }) {
  const usuarioGuardado = localStorage.getItem('usuario');
  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const links = [
    { to: '/dashboard', label: 'Dashboard', roles: ['admin', 'gerente'] },
    { to: '/productos', label: 'Productos', roles: ['admin', 'vendedor', 'bodeguero', 'gerente'] },
    { to: '/ventas', label: 'Ventas', roles: ['admin', 'vendedor'] },
    { to: '/compras', label: 'Compras', roles: ['admin', 'bodeguero'] },
    { to: '/reportes', label: 'Reportes', roles: ['admin', 'auditor', 'gerente'] }
  ];

  return (
    <aside className={`sidebar ${open ? 'open' : 'closed'}`}>
      {links
        .filter((link) => usuario && link.roles.includes(usuario.rol))
        .map((link) => (
          <NavLink key={link.to} to={link.to}>
            {link.label}
          </NavLink>
        ))}
    </aside>
  );
}
