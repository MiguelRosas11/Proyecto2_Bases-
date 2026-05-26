import pool from '../config/db.js';
import sequelize from '../config/sequelize.js';

const ROLES_DB = new Set(['admin', 'vendedor', 'bodeguero', 'auditor', 'gerente']);

export const obtenerRolDb = (req) => {
  const rol = req.usuario?.rol;

  if (!ROLES_DB.has(rol)) {
    throw Object.assign(new Error('Rol no autorizado'), { statusCode: 403 });
  }

  return rol;
};

export const esErrorPermisosDb = (error) => {
  return error?.code === '42501' || error?.parent?.code === '42501' || error?.original?.code === '42501';
};

export const estadoErrorDb = (error, fallback = 500) => {
  return error.statusCode || (esErrorPermisosDb(error) ? 403 : fallback);
};

export const mensajeErrorDb = (error, fallback) => {
  if (esErrorPermisosDb(error)) {
    return 'Permiso denegado por PostgreSQL para este rol.';
  }

  return error.message || fallback;
};

export const ejecutarConRol = async (req, trabajo) => {
  const client = await pool.connect();
  const rol = obtenerRolDb(req);

  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL ROLE ${rol}`);
    const resultado = await trabajo(client);
    await client.query('COMMIT');
    return resultado;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const ejecutarOrmConRol = async (req, trabajo) => {
  const rol = obtenerRolDb(req);

  return sequelize.transaction(async (transaction) => {
    await sequelize.query(`SET LOCAL ROLE ${rol}`, { transaction });
    return trabajo(transaction);
  });
};
