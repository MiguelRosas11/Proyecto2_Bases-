import express from 'express';
import authRoutes from './routes/auth.js';
import ventasRoutes from './routes/ventas.js';
import productosRoutes from './routes/productos.js';
import reportesRoutes from './routes/reportes.js';


const app = express();

app.use(express.json());

// rutas
app.use('/api/auth', authRoutes);

app.use('/api/ventas', ventasRoutes);

app.use('/api/productos', productosRoutes);

app.use('/api/reportes', reportesRoutes);

// health check
app.get('/health', (req, res) => {
  res.send('Backend funcionando');
});

app.listen(3001, () => {
  console.log('Servidor backend en puerto 3001');
});