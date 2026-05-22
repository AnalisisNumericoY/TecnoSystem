const jwt = require('jsonwebtoken');
const { User, Company } = require('../models');

/**
 * Middleware para verificar token JWT
 */
const verifyToken = async (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No se proporcionó token de autenticación'
      });
    }

    const token = authHeader.split(' ')[1];

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar usuario
    const user = await User.findByPk(decoded.userId, {
      include: [{
        model: Company,
        as: 'company',
        attributes: ['id', 'companyName', 'nit', 'emailVerified', 'isActive']
      }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Usuario inactivo'
      });
    }

    if (!user.company || !user.company.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Empresa inactiva. Por favor verifica tu correo electrónico.'
      });
    }

    if (!user.company.emailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Correo electrónico no verificado. Por favor verifica tu cuenta.'
      });
    }

    // Agregar usuario al request
    req.user = user;
    req.company = user.company;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado'
      });
    }

    console.error('Error en verifyToken:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

/**
 * Middleware para verificar roles
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Acceso denegado. Se requiere uno de los siguientes roles: ${roles.join(', ')}`
      });
    }
    next();
  };
};

module.exports = {
  verifyToken,
  authorizeRoles
};
