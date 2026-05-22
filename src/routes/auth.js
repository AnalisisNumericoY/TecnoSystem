const express = require('express');
const router = express.Router();
const { registerCompany, verifyEmail, login } = require('../controllers/authController');

/**
 * @route POST /api/auth/register
 * @description Registrar nueva empresa (supermercado)
 * @access Public
 */
router.post('/register', registerCompany);

/**
 * @route POST /api/auth/verify-email
 * @description Verificar correo electrónico de la empresa
 * @access Public
 */
router.post('/verify-email', verifyEmail);

/**
 * @route POST /api/auth/login
 * @description Login de usuario
 * @access Public
 */
router.post('/login', login);

module.exports = router;
