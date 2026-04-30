import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import ventasRoutes from './routes/ventas.js';
import productosRoutes from './routes/productos.js';
import reportesRoutes from './routes/reportes.js';
import comprasRoutes from './routes/compras.js';
import clientesRoutes from './routes/clientes.js';


const app = express();


app.use(cors());
app.use(express.json());

// rutas
app.use('/api/auth', authRoutes);

app.use('/api/ventas', ventasRoutes);

app.use('/api/productos', productosRoutes);

app.use('/api/reportes', reportesRoutes);

app.use('/api/compras', comprasRoutes);

app.use('/api/clientes', clientesRoutes);

// health check
app.get('/health', (req, res) => {
  res.send('Backend funcionando');
});

app.listen(3001, () => {
  console.log('Servidor backend en puerto 3001');
});