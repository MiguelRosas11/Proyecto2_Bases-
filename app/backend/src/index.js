import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import ventasRoutes from './routes/ventas.js';
import productosRoutes from './routes/productos.js';
import reportesRoutes from './routes/reportes.js';
import comprasRoutes from './routes/compras.js';
import clientesRoutes from './routes/clientes.js';
import proveedoresRoutes from './routes/proveedores.js';
import sequelize from './config/sequelize.js';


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

app.use('/api/proveedores', proveedoresRoutes);

// health check
app.get('/health', (req, res) => {
  res.send('Backend funcionando');
});

sequelize.authenticate()
  .then(() => {
    app.listen(3001, () => {
      console.log('Servidor backend en puerto 3001');
    });
  })
  .catch((error) => {
    console.error('No se pudo conectar Sequelize a PostgreSQL', error);
    process.exit(1);
  });
