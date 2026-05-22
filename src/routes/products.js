const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middleware/auth');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock
} = require('../controllers/productController');

// Todas las rutas requieren autenticación
router.use(verifyToken);

/**
 * @route GET /api/products
 * @description Obtener todos los productos de la empresa
 * @access Private (todos los roles)
 */
router.get('/', getProducts);

/**
 * @route GET /api/products/:id
 * @description Obtener un producto por ID
 * @access Private (todos los roles)
 */
router.get('/:id', getProductById);

/**
 * @route POST /api/products
 * @description Crear nuevo producto
 * @access Private (admin, manager)
 */
router.post('/', authorizeRoles('admin', 'manager'), createProduct);

/**
 * @route PUT /api/products/:id
 * @description Actualizar producto
 * @access Private (admin, manager)
 */
router.put('/:id', authorizeRoles('admin', 'manager'), updateProduct);

/**
 * @route DELETE /api/products/:id
 * @description Eliminar producto
 * @access Private (admin, manager)
 */
router.delete('/:id', authorizeRoles('admin', 'manager'), deleteProduct);

/**
 * @route PATCH /api/products/:id/stock
 * @description Actualizar stock
 * @access Private (admin, manager, cashier)
 */
router.patch('/:id/stock', updateStock);

module.exports = router;
