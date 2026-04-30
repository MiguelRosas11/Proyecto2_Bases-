export default function Header({ onToggleSidebar }) {
  const usuario = JSON.parse(localStorage.getItem('usuario'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = '/';
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-button" onClick={onToggleSidebar}>
          ☰
        </button>
        <h2>TiendaFlow</h2>
      </div>

      <div className="header-right">
        <span>{usuario?.correo}</span>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </div>
    </header>
  );
}