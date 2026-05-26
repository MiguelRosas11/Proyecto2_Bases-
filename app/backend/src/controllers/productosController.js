import { Categoria, Producto, Proveedor } from '../models/index.js';
import { ejecutarOrmConRol, estadoErrorDb, mensajeErrorDb } from '../utils/dbRole.js';

const incluirCatalogos = [
  { model: Categoria, as: 'categoriaInfo', attributes: ['nombre'] },
  { model: Proveedor, as: 'proveedorInfo', attributes: ['nombre'] }
];

const formatearProducto = (producto) => {
  const data = producto.get ? producto.get({ plain: true }) : producto;

  return {
    ...data,
    categoria: data.categoriaInfo?.nombre,
    proveedor: data.proveedorInfo?.nombre
  };
};

export const obtenerProductos = async (req, res) => {
  try {
    const productos = await ejecutarOrmConRol(req, (transaction) => {
      return Producto.findAll({
        include: incluirCatalogos,
        order: [['nombre', 'ASC']],
        transaction
      });
    });

    res.json(productos.map(formatearProducto));
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener productos') });
  }
};

export const obtenerProductoPorId = async (req, res) => {
  try {
    const producto = await ejecutarOrmConRol(req, (transaction) => {
      return Producto.findByPk(req.params.id, { include: incluirCatalogos, transaction });
    });

    if (!producto) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json(formatearProducto(producto));
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error)).json({ message: mensajeErrorDb(error, 'Error al obtener producto') });
  }
};

export const crearProducto = async (req, res) => {
  try {
    const productoCompleto = await ejecutarOrmConRol(req, async (transaction) => {
      const producto = await Producto.create(req.body, { transaction });
      return Producto.findByPk(producto.id, { include: incluirCatalogos, transaction });
    });

    res.status(201).json(formatearProducto(productoCompleto));
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'Error al crear producto') });
  }
};

export const actualizarProducto = async (req, res) => {
  try {
    const productoCompleto = await ejecutarOrmConRol(req, async (transaction) => {
      const producto = await Producto.findByPk(req.params.id, { transaction });

      if (!producto) {
        return null;
      }

      await producto.update(req.body, { transaction });
      return Producto.findByPk(producto.id, { include: incluirCatalogos, transaction });
    });

    if (!productoCompleto) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json(formatearProducto(productoCompleto));
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'Error al actualizar producto') });
  }
};

export const eliminarProducto = async (req, res) => {
  try {
    const eliminado = await ejecutarOrmConRol(req, async (transaction) => {
      const producto = await Producto.findByPk(req.params.id, { transaction });

      if (!producto) {
        return false;
      }

      await producto.destroy({ transaction });
      return true;
    });

    if (!eliminado) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(estadoErrorDb(error, 400)).json({ message: mensajeErrorDb(error, 'No se pudo eliminar producto') });
  }
};
