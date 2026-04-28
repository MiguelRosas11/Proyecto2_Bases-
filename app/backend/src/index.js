import express from 'express';
import pool from './config/db.js';

const app = express();

app.get('/health', (req, res) => {
  res.send('Backend funcionando 🚀');
});

app.listen(3001, () => {
  console.log('Servidor backend en puerto 3001');
});

app.get('/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error conectando a la DB');
  }
});