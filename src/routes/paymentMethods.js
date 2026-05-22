const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const {
  getPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod
} = require('../controllers/paymentMethodController');

// Todas las rutas requieren autenticación
router.use(verifyToken);

/**
 * @route GET /api/payment-methods
 * @description Obtener todos los métodos de pago
 * @access Private (todos los roles)
 */
router.get('/', getPaymentMethods);

/**
 * @route POST /api/payment-methods
 * @description Crear método de pago
 * @access Private (admin, manager)
 */
router.post('/', authorizeRoles('admin', 'manager'), createPaymentMethod);

/**
 * @route PUT /api/payment-methods/:id
 * @description Actualizar método de pago
 * @access Private (admin, manager)
 */
router.put('/:id', authorizeRoles('admin', 'manager'), updatePaymentMethod);

/**
 * @route DELETE /api/payment-methods/:id
 * @description Eliminar método de pago
 * @access Private (admin, manager)
 */
router.delete('/:id', authorizeRoles('admin', 'manager'), deletePaymentMethod);

module.exports = router;
