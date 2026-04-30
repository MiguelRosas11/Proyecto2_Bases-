import { useEffect, useMemo, useState } from 'react';
import { fetchAPI } from '../api/api';
import '../styles/pages.css';

function Productos() {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const productosPorPagina = 10;

  const cargarProductos = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await fetchAPI('/api/productos');
      setProductos(data);
    } catch (err) {
      setError(err.message || 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, categoria]);

  const categorias = useMemo(() => {
    return [...new Set(productos.map((p) => p.categoria).filter(Boolean))];
  }, [productos]);

  const productosFiltrados = useMemo(() => {
    return productos.filter((producto) => {
      const texto = `${producto.nombre} ${producto.categoria} ${producto.proveedor}`.toLowerCase();

      const coincideBusqueda = texto.includes(busqueda.toLowerCase());
      const coincideCategoria = categoria === '' || producto.categoria === categoria;

      return coincideBusqueda && coincideCategoria;
    });
  }, [productos, busqueda, categoria]);

  const totalPaginas = Math.ceil(productosFiltrados.length / productosPorPagina);

  const inicio = (paginaActual - 1) * productosPorPagina;
  const productosPaginados = productosFiltrados.slice(inicio, inicio + productosPorPagina);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Productos</h1>
        <p>Consulta el inventario disponible, proveedores, categorías y niveles de stock.</p>
      </div>

      <section className="filters-card">
        <div className="form-group">
          <label>Buscar producto</label>
          <input
            type="text"
            placeholder="Buscar por producto, categoría o proveedor..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Categoría</label>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button className="primary-button" onClick={cargarProductos}>
          Actualizar
        </button>
      </section>

      {loading && <p className="message">Cargando productos...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          <section className="products-summary">
            <div className="summary-box">
              <span>Total productos</span>
              <strong>{productos.length}</strong>
            </div>

            <div className="summary-box">
              <span>Resultados filtrados</span>
              <strong>{productosFiltrados.length}</strong>
            </div>

            <div className="summary-box">
              <span>Stock bajo</span>
              <strong>{productos.filter((p) => Number(p.stock) < 5).length}</strong>
            </div>
          </section>

          <section className="products-list">
            {productosPaginados.length === 0 ? (
              <p className="message">No se encontraron productos.</p>
            ) : (
              productosPaginados.map((producto) => (
                <article key={producto.id} className="product-card">
                  <div className="product-info">
                    <span className="category-pill">{producto.categoria}</span>
                    <h3>{producto.nombre}</h3>
                    <p>Proveedor: {producto.proveedor}</p>
                  </div>

                  <div className="product-values">
                    <div>
                      <span>Precio venta</span>
                      <strong>Q{Number(producto.precio_venta).toFixed(2)}</strong>
                    </div>

                    <div>
                      <span>Stock</span>
                      <strong className={Number(producto.stock) < 5 ? 'stock-low' : 'stock-ok'}>
                        {producto.stock}
                      </strong>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>

          {totalPaginas > 1 && (
            <div className="pagination">
              <button
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual((prev) => prev - 1)}
              >
                Anterior
              </button>

              <span>
                Página {paginaActual} de {totalPaginas}
              </span>

              <button
                disabled={paginaActual === totalPaginas}
                onClick={() => setPaginaActual((prev) => prev + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Productos;