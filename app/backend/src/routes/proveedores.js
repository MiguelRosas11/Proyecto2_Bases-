import express from 'express';
import {
  actualizarProveedor,
  crearProveedor,
  eliminarProveedor,
  obtenerProveedorPorId,
  obtenerProveedores
} from '../controllers/proveedoresController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verificarToken, obtenerProveedores);
router.get('/:id', verificarToken, obtenerProveedorPorId);
router.post('/', verificarToken, crearProveedor);
router.put('/:id', verificarToken, actualizarProveedor);
router.delete('/:id', verificarToken, eliminarProveedor);

export default router;
