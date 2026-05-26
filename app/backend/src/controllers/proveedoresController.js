import { Proveedor } from '../models/index.js';
import { ejecutarOrmConRol, estadoErrorDb, mensajeErrorDb } from '../utils/dbRole.js';

export const obtenerProveedores = async (req, res) => {
  try {
    const proveedores = await ejecutarOrmConRol(req, (transaction) => {
      return Proveedor.findAll({ order: [['nombre', 'ASC']], transaction });
    });
    res.json(proveedores);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener proveedores') });
  }
};

export const obtenerProveedorPorId = async (req, res) => {
  try {
    const proveedor = await ejecutarOrmConRol(req, (transaction) => {
      return Proveedor.findByPk(req.params.id, { transaction });
    });

    if (!proveedor) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }

    res.json(proveedor);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener proveedor') });
  }
};

export const crearProveedor = async (req, res) => {
  try {
    const proveedor = await ejecutarOrmConRol(req, (transaction) => {
      return Proveedor.create(req.body, { transaction });
    });
    res.status(201).json(proveedor);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'Error al crear proveedor') });
  }
};

export const actualizarProveedor = async (req, res) => {
  try {
    const proveedor = await ejecutarOrmConRol(req, async (transaction) => {
      const proveedorDb = await Proveedor.findByPk(req.params.id, { transaction });

      if (!proveedorDb) {
        return null;
      }

      await proveedorDb.update(req.body, { transaction });
      return proveedorDb;
    });

    if (!proveedor) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }

    res.json(proveedor);
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'Error al actualizar proveedor') });
  }
};

export const eliminarProveedor = async (req, res) => {
  try {
    const eliminado = await ejecutarOrmConRol(req, async (transaction) => {
      const proveedor = await Proveedor.findByPk(req.params.id, { transaction });

      if (!proveedor) {
        return false;
      }

      await proveedor.destroy({ transaction });
      return true;
    });

    if (!eliminado) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }

    res.json({ message: 'Proveedor eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'No se pudo eliminar proveedor') });
  }
};
