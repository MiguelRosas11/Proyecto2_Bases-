import { NavLink } from 'react-router-dom';

export default function Sidebar({ open }) {
  return (
    <aside className={`sidebar ${open ? 'open' : 'closed'}`}>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/productos">Productos</NavLink>
      <NavLink to="/ventas">Ventas</NavLink>
      <NavLink to="/compras">Compras</NavLink>
      <NavLink to="/reportes">Reportes</NavLink>
    </aside>
  );
}