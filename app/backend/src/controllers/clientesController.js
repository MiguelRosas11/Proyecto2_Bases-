import { Cliente } from '../models/index.js';
import { ejecutarConRol, ejecutarOrmConRol, estadoErrorDb, mensajeErrorDb } from '../utils/dbRole.js';

export const obtenerClientes = async (req, res) => {
  try {
    const clientes = await ejecutarOrmConRol(req, (transaction) => {
      return Cliente.findAll({ order: [['nombre', 'ASC']], transaction });
    });
    res.json(clientes);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener clientes') });
  }
};

export const obtenerClientePorId = async (req, res) => {
  try {
    const cliente = await ejecutarOrmConRol(req, (transaction) => {
      return Cliente.findByPk(req.params.id, { transaction });
    });

    if (!cliente) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }

    res.json(cliente);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener cliente') });
  }
};

export const crearCliente = async (req, res) => {
  try {
    const cliente = await ejecutarOrmConRol(req, (transaction) => {
      return Cliente.create(req.body, { transaction });
    });
    res.status(201).json(cliente);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'Error al crear cliente') });
  }
};

export const actualizarCliente = async (req, res) => {
  try {
    const cliente = await ejecutarOrmConRol(req, async (transaction) => {
      const clienteDb = await Cliente.findByPk(req.params.id, { transaction });

      if (!clienteDb) {
        return null;
      }

      await clienteDb.update(req.body, { transaction });
      return clienteDb;
    });

    if (!cliente) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }

    res.json(cliente);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'Error al actualizar cliente') });
  }
};

export const eliminarCliente = async (req, res) => {
  try {
    const eliminado = await ejecutarOrmConRol(req, async (transaction) => {
      const cliente = await Cliente.findByPk(req.params.id, { transaction });

      if (!cliente) {
        return false;
      }

      await cliente.destroy({ transaction });
      return true;
    });

    if (!eliminado) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }

    res.json({ message: 'Cliente eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'No se pudo eliminar cliente') });
  }
};

export const buscarOCrearClientePorNit = async (req, res) => {
  try {
    const { nit } = req.body;

    const nitLimpio = nit?.trim() || null;

    if (nitLimpio && nitLimpio.length < 6) {
      return res.status(400).json({ message: 'El NIT debe tener al menos 6 caracteres' });
    }

    const result = await ejecutarConRol(req, (client) => {
      return client.query(
        'CALL sp_buscar_o_crear_cliente_nit($1::text, NULL::integer, NULL::varchar)',
        [nitLimpio]
      );
    });

    const cliente = result.rows[0];

    res.json({
      id_cliente: cliente.p_id_cliente,
      nombre: cliente.p_nombre,
      nit: nitLimpio || 'CF'
    });
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 500)).json({ message: mensajeErrorDb(error, 'Error al buscar o crear cliente') });
  }
};
