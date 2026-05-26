import { ejecutarConRol, estadoErrorDb, mensajeErrorDb } from '../utils/dbRole.js';

export const crearVenta = async (req, res) => {
  try {
    const { nit, productos } = req.body;
    const id_empleado = req.usuario.id_empleado;

    if (!productos || productos.length === 0) {
      return res.status(400).json({ message: 'Datos incompletos para crear la venta' });
    }

    const result = await ejecutarConRol(req, (client) => {
      return client.query(
        'CALL sp_crear_venta($1::text, $2::integer, $3::jsonb, NULL::integer, NULL::timestamp, NULL::numeric)',
        [nit?.trim() || null, id_empleado, JSON.stringify(productos)]
      );
    });

    const venta = {
      id: result.rows[0].p_id_venta,
      fecha: result.rows[0].p_fecha,
      total: result.rows[0].p_total
    };

    res.status(201).json({
      message: 'Venta registrada correctamente',
      venta
    });

  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, error.message) });
  }
};

export const obtenerVentas = async (req, res) => {
  try {
    const result = await ejecutarConRol(req, (client) => {
      return client.query(`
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
    });

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener ventas') });
  }
};
