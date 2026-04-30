import pool from '../config/db.js';

export const crearCompra = async (req, res) => {
  const client = await pool.connect();

  try {
    const { id_proveedor, productos } = req.body;

    if (!id_proveedor || !productos || productos.length === 0) {
      return res.status(400).json({ message: 'Datos incompletos para crear la compra' });
    }

    await client.query('BEGIN');

    let total = 0;

    for (const item of productos) {
      if (item.cantidad <= 0) {
        throw new Error('La cantidad debe ser mayor a 0');
      }

      const productoResult = await client.query(
        `SELECT id, nombre, precio_compra, id_proveedor
         FROM producto
         WHERE id = $1`,
        [item.id_producto]
      );

      if (productoResult.rows.length === 0) {
        throw new Error(`El producto con id ${item.id_producto} no existe`);
      }

      const producto = productoResult.rows[0];

      if (producto.id_proveedor !== id_proveedor) {
        throw new Error(`El producto ${producto.nombre} no pertenece al proveedor seleccionado`);
      }

      total += Number(producto.precio_compra) * Number(item.cantidad);
    }

    const compraResult = await client.query(
      `INSERT INTO compra (id_proveedor, total)
       VALUES ($1, $2)
       RETURNING id, fecha, total`,
      [id_proveedor, total]
    );

    const compra = compraResult.rows[0];

    for (const item of productos) {
      const productoResult = await client.query(
        `SELECT precio_compra
         FROM producto
         WHERE id = $1`,
        [item.id_producto]
      );

      const precioUnitario = Number(productoResult.rows[0].precio_compra);
      const subtotal = precioUnitario * Number(item.cantidad);

      await client.query(
        `INSERT INTO detalle_compra
         (id_compra, id_producto, cantidad, precio_unitario_compra, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [compra.id, item.id_producto, item.cantidad, precioUnitario, subtotal]
      );

      await client.query(
        `UPDATE producto
         SET stock = stock + $1
         WHERE id = $2`,
        [item.cantidad, item.id_producto]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Compra registrada correctamente',
      compra
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
};

export const obtenerCompras = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        c.id,
        c.fecha,
        c.total,
        p.nombre AS proveedor
      FROM compra c
      JOIN proveedor p ON c.id_proveedor = p.id
      ORDER BY c.fecha DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener compras' });
  }
};