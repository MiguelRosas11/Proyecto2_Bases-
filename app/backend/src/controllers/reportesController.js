import pool from '../config/db.js';

export const obtenerGanancias = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COALESCE((SELECT SUM(total) FROM venta), 0) AS total_ventas,
        COALESCE((SELECT SUM(total) FROM compra), 0) AS total_compras,
        COALESCE((SELECT SUM(total) FROM venta), 0) - 
        COALESCE((SELECT SUM(total) FROM compra), 0) AS ganancia_estimada
    `);

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener ganancias' });
  }
};

export const obtenerVentasPorDia = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        DATE(fecha) AS fecha,
        COUNT(*) AS cantidad_ventas,
        SUM(total) AS total_vendido
      FROM venta
      GROUP BY DATE(fecha)
      HAVING SUM(total) > 0
      ORDER BY fecha ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener ventas por día' });
  }
};

export const obtenerProductosMasVendidos = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id,
        p.nombre,
        SUM(dv.cantidad) AS unidades_vendidas,
        SUM(dv.subtotal) AS total_generado
      FROM detalle_venta dv
      JOIN producto p ON dv.id_producto = p.id
      GROUP BY p.id, p.nombre
      ORDER BY unidades_vendidas DESC
      LIMIT 10
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener productos más vendidos' });
  }
};

export const obtenerStockBajo = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        producto,
        categoria,
        proveedor,
        stock,
        precio_venta
      FROM vista_inventario
      WHERE stock < 5
      ORDER BY stock ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener productos con stock bajo' });
  }
};

export const obtenerMovimientos = async (req, res) => {
  try {
    const result = await pool.query(`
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

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener movimientos' });
  }
};