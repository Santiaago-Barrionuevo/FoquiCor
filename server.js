const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ===== PRODUCTOS =====
app.get('/productos', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM productos');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/productos', async (req, res) => {
  try {
    const { id, nombre, precio, stock } = req.body;
    await pool.query(
      'INSERT INTO productos VALUES ($1, $2, $3, $4)',
      [id, nombre, precio, stock]
    );
    res.json({ mensaje: 'Producto registrado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== VENTAS =====
app.get('/ventas', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM ventas');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/ventas', async (req, res) => {
  try {
    const { producto_id, cantidad, total } = req.body;
    await pool.query(
      'INSERT INTO ventas (producto_id, cantidad, total) VALUES ($1, $2, $3)',
      [producto_id, cantidad, total]
    );
    await pool.query(
      'UPDATE productos SET stock = stock - $1 WHERE id = $2',
      [cantidad, producto_id]
    );
    res.json({ mensaje: 'Venta registrada' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== PROVEEDORES =====
app.get('/proveedores', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM proveedores');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/proveedores', async (req, res) => {
  try {
    const { nombre, contacto, telefono } = req.body;
    await pool.query(
      'INSERT INTO proveedores (nombre, contacto, telefono) VALUES ($1, $2, $3)',
      [nombre, contacto, telefono]
    );
    res.json({ mensaje: 'Proveedor registrado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});