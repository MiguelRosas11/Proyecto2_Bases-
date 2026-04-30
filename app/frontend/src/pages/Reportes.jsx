import { useEffect, useMemo, useState } from 'react';
import { fetchAPI } from '../api/api';

export default function Reportes() {
  const [ganancias, setGanancias] = useState(null);
  const [ventasPorDia, setVentasPorDia] = useState([]);
  const [productosVendidos, setProductosVendidos] = useState([]);
  const [stockBajo, setStockBajo] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarReportes();
  }, []);

  const cargarReportes = async () => {
    try {
      setLoading(true);
      setMensaje('');

      const [
        gananciasData,
        ventasPorDiaData,
        productosVendidosData,
        stockBajoData,
        movimientosData
      ] = await Promise.all([
        fetchAPI('/api/reportes/ganancias'),
        fetchAPI('/api/reportes/ventas-por-dia'),
        fetchAPI('/api/reportes/productos-mas-vendidos'),
        fetchAPI('/api/reportes/stock-bajo'),
        fetchAPI('/api/reportes/movimientos')
      ]);

      setGanancias(gananciasData);
      setVentasPorDia(ventasPorDiaData);
      setProductosVendidos(productosVendidosData);
      setStockBajo(stockBajoData);
      setMovimientos(movimientosData);
    } catch (error) {
      setMensaje(error.message);
    } finally {
      setLoading(false);
    }
  };

  const topProductos = productosVendidos.slice(0, 6);

  const maxVentaDia = useMemo(() => {
    return Math.max(...ventasPorDia.map((v) => Number(v.total_vendido || 0)), 1);
  }, [ventasPorDia]);

  const puntosLinea = useMemo(() => {
    if (ventasPorDia.length === 0) return '';

    return ventasPorDia
      .map((venta, index) => {
        const x = ventasPorDia.length === 1 ? 50 : (index / (ventasPorDia.length - 1)) * 100;
        const y = 100 - (Number(venta.total_vendido || 0) / maxVentaDia) * 80;
        return `${x},${y}`;
      })
      .join(' ');
  }, [ventasPorDia, maxVentaDia]);

  const maxProducto = useMemo(() => {
    return Math.max(...topProductos.map((p) => Number(p.unidades_vendidas || 0)), 1);
  }, [topProductos]);

  if (loading) {
    return (
      <div className="page">
        <p className="message">Cargando reportes...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header report-header">
        <div>
          <h1>Reportes</h1>
          <p>Analiza ventas, compras, movimientos, productos vendidos y alertas de stock.</p>
        </div>

        <button className="primary-button" onClick={cargarReportes}>
          Actualizar
        </button>
      </div>

      {mensaje && <p className="error-message">{mensaje}</p>}

      <section className="report-summary">
        <div className="summary-box">
          <span>Total vendido</span>
          <strong>Q{Number(ganancias?.total_ventas || 0).toFixed(2)}</strong>
        </div>

        <div className="summary-box">
          <span>Total comprado</span>
          <strong>Q{Number(ganancias?.total_compras || 0).toFixed(2)}</strong>
        </div>

        <div className="summary-box">
          <span>Ganancia estimada</span>
          <strong>Q{Number(ganancias?.ganancia_estimada || 0).toFixed(2)}</strong>
        </div>
      </section>

      <section className="report-grid">
        <article className="report-panel large">
          <div className="panel-header">
            <h3>Ventas a lo largo del tiempo</h3>
            <p>Total vendido por día.</p>
          </div>

          {ventasPorDia.length === 0 ? (
            <p className="empty-text">Sin datos de ventas.</p>
          ) : (
            <div className="line-chart">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <polyline points={puntosLinea} />
              </svg>

              <div className="chart-labels">
                {ventasPorDia.slice(0, 5).map((venta) => (
                  <span key={venta.fecha}>
                    {new Date(venta.fecha).toLocaleDateString()}
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>

        <article className="report-panel">
          <div className="panel-header">
            <h3>Stock bajo</h3>
            <p>Productos con menos de 5 unidades.</p>
          </div>

          <div className="mini-list">
            {stockBajo.length === 0 ? (
              <p className="empty-text">Sin productos críticos.</p>
            ) : (
              stockBajo.slice(0, 5).map((producto) => (
                <div className="mini-row" key={producto.id}>
                  <div>
                    <strong>{producto.producto}</strong>
                    <span>{producto.categoria}</span>
                  </div>
                  <b className="stock-low">{producto.stock}</b>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="report-grid">
        <article className="report-panel">
          <div className="panel-header">
            <h3>Productos más vendidos</h3>
            <p>Comparación por unidades vendidas.</p>
          </div>

          <div className="bar-list">
            {topProductos.length === 0 ? (
              <p className="empty-text">Sin productos vendidos.</p>
            ) : (
              topProductos.map((producto) => (
                <div className="bar-item" key={producto.id}>
                  <div className="bar-info">
                    <span>{producto.nombre}</span>
                    <strong>{producto.unidades_vendidas}</strong>
                  </div>

                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(Number(producto.unidades_vendidas) / maxProducto) * 100}%`
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="report-panel large">
          <div className="panel-header">
            <h3>Movimientos recientes</h3>
            <p>Datos crudos de ventas y compras en orden cronológico.</p>
          </div>

          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tipo</th>
                  <th>Fecha</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                {movimientos.length === 0 ? (
                  <tr>
                    <td colSpan="4">Sin movimientos registrados.</td>
                  </tr>
                ) : (
                  movimientos.map((movimiento) => (
                    <tr key={`${movimiento.tipo}-${movimiento.id}`}>
                      <td>{movimiento.id}</td>
                      <td>
                        <span className={movimiento.tipo === 'venta' ? 'tag-sale' : 'tag-buy'}>
                          {movimiento.tipo}
                        </span>
                      </td>
                      <td>{new Date(movimiento.fecha).toLocaleString()}</td>
                      <td>Q{Number(movimiento.total).toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
}