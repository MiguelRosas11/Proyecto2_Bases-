import express from 'express';
import { crearCompra, obtenerCompras } from '../controllers/comprasController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verificarToken, obtenerCompras);
router.post('/', verificarToken, crearCompra);

export default router;
