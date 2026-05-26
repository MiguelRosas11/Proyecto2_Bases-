import { DataTypes } from 'sequelize';
import sequelize from '../config/sequelize.js';

export const Categoria = sequelize.define('Categoria', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false }
}, {
  tableName: 'categoria',
  timestamps: false
});

export const Proveedor = sequelize.define('Proveedor', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false }
}, {
  tableName: 'proveedor',
  timestamps: false
});

export const Producto = sequelize.define('Producto', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(150), allowNull: false },
  precio_venta: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  precio_compra: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  stock: { type: DataTypes.INTEGER, allowNull: false },
  id_categoria: { type: DataTypes.INTEGER, allowNull: false },
  id_proveedor: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'producto',
  timestamps: false
});

export const Cliente = sequelize.define('Cliente', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  nit: { type: DataTypes.STRING(20), allowNull: false }
}, {
  tableName: 'cliente',
  timestamps: false
});

Producto.belongsTo(Categoria, { foreignKey: 'id_categoria', as: 'categoriaInfo' });
Producto.belongsTo(Proveedor, { foreignKey: 'id_proveedor', as: 'proveedorInfo' });
Categoria.hasMany(Producto, { foreignKey: 'id_categoria' });
Proveedor.hasMany(Producto, { foreignKey: 'id_proveedor' });

export { sequelize };
