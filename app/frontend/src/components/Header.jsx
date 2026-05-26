export default function Header({ onToggleSidebar }) {
  const usuario = (() => {
    try {
      return JSON.parse(localStorage.getItem('usuario'));
    } catch {
      return null;
    }
  })();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.href = '/';
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-button" onClick={onToggleSidebar} aria-label="Abrir menu">
          &#9776;
        </button>
        <h2>TiendaFlow</h2>
      </div>

      <div className="header-right">
        <span className="user-email">{usuario?.correo}</span>
        <button className="logout-button" onClick={handleLogout}>Cerrar sesión</button>
      </div>
    </header>
  );
}
