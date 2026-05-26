import express from 'express';
import { crearVenta, obtenerVentas } from '../controllers/ventasController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verificarToken, obtenerVentas);
router.post('/', verificarToken, crearVenta);

export default router;
