import express from 'express';
import {
  obtenerGanancias,
  obtenerVentasPorDia,
  obtenerProductosMasVendidos,
  obtenerStockBajo,
  obtenerMovimientos
} from '../controllers/reportesController.js';

import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/ganancias', verificarToken, obtenerGanancias);
router.get('/ventas-por-dia', verificarToken, obtenerVentasPorDia);
router.get('/productos-mas-vendidos', verificarToken, obtenerProductosMasVendidos);
router.get('/stock-bajo', verificarToken, obtenerStockBajo);
router.get('/movimientos', verificarToken, obtenerMovimientos);

export default router;
