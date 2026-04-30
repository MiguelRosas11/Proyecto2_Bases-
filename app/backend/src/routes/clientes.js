import express from 'express';
import { buscarOCrearClientePorNit } from '../controllers/clientesController.js';
import { verificarToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/nit', verificarToken, buscarOCrearClientePorNit);

export default router; 