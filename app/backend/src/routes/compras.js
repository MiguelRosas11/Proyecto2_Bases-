import express from 'express';
import { crearCompra, obtenerCompras } from '../controllers/comprasController.js';
import { verificarToken, soloAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verificarToken, soloAdmin, obtenerCompras);
router.post('/', verificarToken, soloAdmin, crearCompra);

export default router;