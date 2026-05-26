import { ejecutarConRol, estadoErrorDb, mensajeErrorDb } from '../utils/dbRole.js';

export const crearCompra = async (req, res) => {
  try {
    const { id_proveedor, productos } = req.body;

    if (!id_proveedor || !productos || productos.length === 0) {
      return res.status(400).json({ message: 'Datos incompletos para crear la compra' });
    }

    const result = await ejecutarConRol(req, (client) => {
      return client.query(
        'CALL sp_crear_compra($1::integer, $2::jsonb, NULL::integer, NULL::timestamp, NULL::numeric)',
        [id_proveedor, JSON.stringify(productos)]
      );
    });

    const compra = {
      id: result.rows[0].p_id_compra,
      fecha: result.rows[0].p_fecha,
      total: result.rows[0].p_total
    };

    res.status(201).json({
      message: 'Compra registrada correctamente',
      compra
    });

  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, error.message) });
  }
};

export const obtenerCompras = async (req, res) => {
  try {
    const result = await ejecutarConRol(req, (client) => {
      return client.query(`
        SELECT
          c.id,
          c.fecha,
          c.total,
          p.nombre AS proveedor
        FROM compra c
        JOIN proveedor p ON c.id_proveedor = p.id
        ORDER BY c.fecha DESC
      `);
    });

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener compras') });
  }
};
