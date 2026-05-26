import express from 'express';
import {
  actualizarCliente,
  buscarOCrearClientePorNit,
  crearCliente,
  eliminarCliente,
  obtenerClientePorId,
  obtenerClientes
} from '../controllers/clientesController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verificarToken, obtenerClientes);
router.post('/nit', verificarToken, buscarOCrearClientePorNit);
router.get('/:id', verificarToken, obtenerClientePorId);
router.post('/', verificarToken, crearCliente);
router.put('/:id', verificarToken, actualizarCliente);
router.delete('/:id', verificarToken, eliminarCliente);

export default router; 
