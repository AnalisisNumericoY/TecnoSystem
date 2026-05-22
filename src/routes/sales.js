const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const {
  createSale,
  getSales,
  getSaleById,
  cancelSale
} = require('../controllers/saleController');

// Todas las rutas requieren autenticación
router.use(verifyToken);

/**
 * @route GET /api/sales
 * @description Obtener todas las ventas de la empresa
 * @access Private (todos los roles)
 */
router.get('/', getSales);

/**
 * @route GET /api/sales/:id
 * @description Obtener una venta por ID
 * @access Private (todos los roles)
 */
router.get('/:id', getSaleById);

/**
 * @route POST /api/sales
 * @description Crear nueva venta (POS)
 * @access Private (cashier, manager, admin)
 */
router.post('/', authorizeRoles('cashier', 'manager', 'admin'), createSale);

/**
 * @route POST /api/sales/:id/cancel
 * @description Cancelar venta
 * @access Private (manager, admin)
 */
router.post('/:id/cancel', authorizeRoles('manager', 'admin'), cancelSale);

module.exports = router;
