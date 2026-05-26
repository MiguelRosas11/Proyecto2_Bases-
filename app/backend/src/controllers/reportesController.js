import { ejecutarConRol, estadoErrorDb, mensajeErrorDb } from '../utils/dbRole.js';

export const obtenerGanancias = async (req, res) => {
  try {
    const result = await ejecutarConRol(req, (client) => {
      return client.query(`
        SELECT
          COALESCE((SELECT SUM(total) FROM venta), 0) AS total_ventas,
          COALESCE((SELECT SUM(total) FROM compra), 0) AS total_compras,
          COALESCE((SELECT SUM(total) FROM venta), 0) -
          COALESCE((SELECT SUM(total) FROM compra), 0) AS ganancia_estimada
      `);
    });

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener ganancias') });
  }
};

export const obtenerVentasPorDia = async (req, res) => {
  try {
    const result = await ejecutarConRol(req, (client) => {
      return client.query(`
        SELECT
          DATE(fecha) AS fecha,
          COUNT(*) AS cantidad_ventas,
          SUM(total) AS total_vendido
        FROM venta
        GROUP BY DATE(fecha)
        HAVING SUM(total) > 0
        ORDER BY fecha ASC
      `);
    });

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener ventas por dia') });
  }
};

export const obtenerProductosMasVendidos = async (req, res) => {
  try {
    const result = await ejecutarConRol(req, async (client) => {
      await client.query("CALL sp_obtener_top_productos($1, 'top_productos')", [10]);
      return client.query('FETCH ALL FROM top_productos');
    });

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener productos mas vendidos') });
  }
};

export const obtenerStockBajo = async (req, res) => {
  try {
    const result = await ejecutarConRol(req, async (client) => {
      await client.query("CALL sp_productos_stock_bajo($1, 'stock_bajo')", [5]);
      return client.query('FETCH ALL FROM stock_bajo');
    });

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener productos con stock bajo') });
  }
};

export const obtenerMovimientos = async (req, res) => {
  try {
    const result = await ejecutarConRol(req, (client) => {
      return client.query(`
        WITH movimientos AS (
          SELECT
            id,
            fecha,
            'venta' AS tipo,
            total
          FROM venta

          UNION ALL

          SELECT
            id,
            fecha,
            'compra' AS tipo,
            total
          FROM compra
        )
        SELECT *
        FROM movimientos
        ORDER BY fecha DESC
        LIMIT 30
      `);
    });

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener movimientos') });
  }
};
