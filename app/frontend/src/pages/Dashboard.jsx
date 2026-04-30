import { useEffect, useState } from 'react';
import { fetchAPI } from '../api/api';

export default function Dashboard() {
  const [ganancias, setGanancias] = useState(null);
  const [productosVendidos, setProductosVendidos] = useState([]);
  const [stockBajo, setStockBajo] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDashboard();

    const intervalo = setInterval(() => {
      cargarDashboard(false);
    }, 10000);

    return () => clearInterval(intervalo);
  }, []);

  const cargarDashboard = async (mostrarCarga = true) => {
    try {
      if (mostrarCarga) setLoading(true);

      const [
        gananciasData,
        productosVendidosData,
        stockBajoData,
        movimientosData
      ] = await Promise.all([
        fetchAPI('/api/reportes/ganancias'),
        fetchAPI('/api/reportes/productos-mas-vendidos'),
        fetchAPI('/api/reportes/stock-bajo'),
        fetchAPI('/api/reportes/movimientos')
      ]);

      setGanancias(gananciasData);
      setProductosVendidos(productosVendidosData);
      setStockBajo(stockBajoData);
      setMovimientos(movimientosData);
      setMensaje('');
    } catch (error) {
      setMensaje(error.message);
    } finally {
      if (mostrarCarga) setLoading(false);
    }
  };

  const productoMasVendido = productosVendidos[0];
  const ultimosMovimientos = movimientos.slice(0, 6);
  const productosStockBajo = stockBajo.slice(0, 5);
  const topProductos = productosVendidos.slice(0, 5);

  if (loading) {
    return (
      <div className="page">
        <p className="message">Cargando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="dashboard-hero">
        <div>
          <h1>Dashboard</h1>
          <p>Vista rápida del estado de la tienda.</p>
        </div>
      </div>

      {mensaje && <p className="error-message">{mensaje}</p>}

      <section className="dashboard-summary">
        <div className="dashboard-card">
          <span>Total vendido</span>
          <h2>Q{Number(ganancias?.total_ventas || 0).toFixed(2)}</h2>
        </div>

        <div className="dashboard-card">
          <span>Total comprado</span>
          <h2>Q{Number(ganancias?.total_compras || 0).toFixed(2)}</h2>
        </div>

        <div className="dashboard-card highlight">
          <span>Ganancia</span>
          <h2>Q{Number(ganancias?.ganancia_estimada || 0).toFixed(2)}</h2>
        </div>

        <div className="dashboard-card warning">
          <span>Stock bajo</span>
          <h2>{stockBajo.length}</h2>
        </div>
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-panel large">
          <div className="panel-header">
            <h3>Últimos movimientos</h3>
          </div>

          <div className="movement-list">
            {ultimosMovimientos.length === 0 ? (
              <p className="empty-text">Sin movimientos</p>
            ) : (
              ultimosMovimientos.map((mov) => (
                <div key={`${mov.tipo}-${mov.id}`} className="movement-row">
                  <div>
                    <strong>{mov.tipo === 'venta' ? 'Venta' : 'Compra'}</strong>
                    <span>{new Date(mov.fecha).toLocaleString()}</span>
                  </div>

                  <div className={mov.tipo === 'venta' ? 'amount-sale' : 'amount-buy'}>
                    {mov.tipo === 'venta' ? '+' : '-'} Q{Number(mov.total).toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="panel-header">
            <h3>Top productos vendidos</h3>
          </div>

          <div className="mini-list">
            {topProductos.length === 0 ? (
              <p className="empty-text">Sin datos</p>
            ) : (
              topProductos.map((p, i) => (
                <div className="mini-row" key={p.id}>
                  <div>
                    <strong>{i + 1}. {p.nombre}</strong>
                    <span>Q{Number(p.total_generado).toFixed(2)}</span>
                  </div>
                  <b>{p.unidades_vendidas}</b>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="dashboard-panel large">
          <div className="panel-header">
            <h3>Producto más vendido</h3>
          </div>

          {productoMasVendido ? (
            <div className="best-product compact">
              <h2>{productoMasVendido.nombre}</h2>
              <p>{productoMasVendido.unidades_vendidas} unidades vendidas</p>
              <strong>
                Q{Number(productoMasVendido.total_generado).toFixed(2)}
              </strong>
            </div>
          ) : (
            <p className="empty-text">Sin datos</p>
          )}
        </article>

        <article className="dashboard-panel">
          <div className="panel-header">
            <h3>Stock bajo</h3>
          </div>

          <div className="mini-list">
            {productosStockBajo.length === 0 ? (
              <p className="empty-text">Sin datos</p>
            ) : (
              productosStockBajo.map((p) => (
                <div className="mini-row" key={p.id}>
                  <div>
                    <strong>{p.producto}</strong>
                    <span>{p.categoria}</span>
                  </div>
                  <b className="stock-low">{p.stock}</b>
                </div>
              ))
            )}
          </div>
        </article>
      </section>
    </div>
  );
}