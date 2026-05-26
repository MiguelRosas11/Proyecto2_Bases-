export const rutaInicialPorRol = (rol) => {
  const rutas = {
    admin: '/dashboard',
    vendedor: '/ventas',
    bodeguero: '/compras',
    auditor: '/reportes',
    gerente: '/dashboard'
  };

  return rutas[rol] || '/';
};
