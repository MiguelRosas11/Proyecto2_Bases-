import pool from '../config/db.js';

export const obtenerProductos = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.id,
        p.nombre,
        p.precio_venta,
        p.precio_compra,
        p.stock,
        p.id_categoria,
        p.id_proveedor,
        c.nombre AS categoria,
        pr.nombre AS proveedor
      FROM producto p
      JOIN categoria c ON p.id_categoria = c.id
      JOIN proveedor pr ON p.id_proveedor = pr.id
      ORDER BY p.nombre
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener productos' });
  }
};