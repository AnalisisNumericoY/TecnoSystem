const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection, syncModels } = require('./config/database');
const routes = require('./routes');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (frontend)
app.use(express.static(path.join(__dirname, '../public')));

// Rutas API
app.use('/api', routes);

// Ruta para servir el frontend en cualquier ruta no encontrada
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Iniciar servidor y conectar a base de datos
const startServer = async () => {
  try {
    // Probar conexión a PostgreSQL
    await testConnection();
    
    // Sincronizar modelos
    await syncModels();
    
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`📊 Modo: ${process.env.NODE_ENV || 'development'}\n`);
      console.log('=== RUTAS DISPONIBLES ===');
      console.log('POST   /api/auth/register      - Registrar empresa');
      console.log('POST   /api/auth/verify-email  - Verificar email');
      console.log('POST   /api/auth/login         - Login');
      console.log('GET    /api/products           - Listar productos');
      console.log('POST   /api/products           - Crear producto');
      console.log('GET    /api/sales              - Listar ventas');
      console.log('POST   /api/sales              - Crear venta (POS)');
      console.log('GET    /api/payment-methods    - Listar métodos de pago');
      console.log('===========================\n');
    });
  } catch (error) {
    console.error('❌ Error iniciando el servidor:', error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
