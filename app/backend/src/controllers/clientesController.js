import pool from '../config/db.js';

export const buscarOCrearClientePorNit = async (req, res) => {
  try {
    const { nit } = req.body;

    if (!nit || nit.trim() === '') {
      return res.json({ id_cliente: 1, nombre: 'Consumidor Final', nit: 'CF' });
    }

    const nitLimpio = nit.trim();

    if (nitLimpio.length < 6) {
      return res.status(400).json({ message: 'El NIT debe tener al menos 6 caracteres' });
    }

    const clienteExistente = await pool.query(
      'SELECT id, nombre, nit FROM cliente WHERE nit = $1',
      [nitLimpio]
    );

    if (clienteExistente.rows.length > 0) {
      const cliente = clienteExistente.rows[0];

      return res.json({
        id_cliente: cliente.id,
        nombre: cliente.nombre,
        nit: cliente.nit
      });
    }

    const nuevoCliente = await pool.query(
      `INSERT INTO cliente (nombre, nit)
       VALUES ($1, $2)
       RETURNING id, nombre, nit`,
      [`Cliente NIT ${nitLimpio}`, nitLimpio]
    );

    const cliente = nuevoCliente.rows[0];

    res.status(201).json({
      id_cliente: cliente.id,
      nombre: cliente.nombre,
      nit: cliente.nit
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al buscar o crear cliente' });
  }
};