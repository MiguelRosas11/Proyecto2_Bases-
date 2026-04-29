import express from 'express';
import { obtenerProductos } from '../controllers/productosController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verificarToken, obtenerProductos);

export default router;