import pool from '../config/db.js';

export const crearVenta = async (req, res) => {
  const client = await pool.connect();

  try {
    const { nit, productos } = req.body;
    const id_empleado = req.usuario.id_empleado;

    if (!productos || productos.length === 0) {
      return res.status(400).json({ message: 'Datos incompletos para crear la venta' });
    }

    await client.query('BEGIN');

    let id_cliente = 1;
    const nitLimpio = nit?.trim();

    if (nitLimpio) {
      if (nitLimpio.length < 6) {
        throw new Error('El NIT debe tener al menos 6 caracteres');
      }

      const clienteExistente = await client.query(
        'SELECT id FROM cliente WHERE nit = $1',
        [nitLimpio]
      );

      if (clienteExistente.rows.length > 0) {
        id_cliente = clienteExistente.rows[0].id;
      } else {
        const nuevoCliente = await client.query(
          `INSERT INTO cliente (nombre, nit)
           VALUES ($1, $2)
           RETURNING id`,
          [`Cliente NIT ${nitLimpio}`, nitLimpio]
        );

        id_cliente = nuevoCliente.rows[0].id;
      }
    }

    let total = 0;

    for (const item of productos) {
      const productoResult = await client.query(
        'SELECT id, nombre, precio_venta, stock FROM producto WHERE id = $1',
        [item.id_producto]
      );

      if (productoResult.rows.length === 0) {
        throw new Error(`El producto con id ${item.id_producto} no existe`);
      }

      const producto = productoResult.rows[0];

      if (item.cantidad <= 0) {
        throw new Error('La cantidad debe ser mayor a 0');
      }

      if (producto.stock < item.cantidad) {
        throw new Error(`Stock insuficiente para ${producto.nombre}`);
      }

      total += Number(producto.precio_venta) * Number(item.cantidad);
    }

    const ventaResult = await client.query(
      `INSERT INTO venta (id_cliente, id_empleado, total)
       VALUES ($1, $2, $3)
       RETURNING id, fecha, total`,
      [id_cliente, id_empleado, total]
    );

    const venta = ventaResult.rows[0];

    for (const item of productos) {
      const productoResult = await client.query(
        'SELECT precio_venta FROM producto WHERE id = $1',
        [item.id_producto]
      );

      const precioUnitario = Number(productoResult.rows[0].precio_venta);
      const subtotal = precioUnitario * Number(item.cantidad);

      await client.query(
        `INSERT INTO detalle_venta
         (id_venta, id_producto, cantidad, precio_unitario_venta, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [venta.id, item.id_producto, item.cantidad, precioUnitario, subtotal]
      );

      await client.query(
        `UPDATE producto
         SET stock = stock - $1
         WHERE id = $2`,
        [item.cantidad, item.id_producto]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Venta registrada correctamente',
      venta
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
};

export const obtenerVentas = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        v.id,
        v.fecha,
        v.total,
        c.nombre AS cliente,
        c.nit,
        e.nombre AS empleado
      FROM venta v
      JOIN cliente c ON v.id_cliente = c.id
      JOIN empleado e ON v.id_empleado = e.id
      ORDER BY v.fecha DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener ventas' });
  }
};