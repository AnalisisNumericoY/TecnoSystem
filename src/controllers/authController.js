const crypto = require('crypto');
const { Company, User } = require('../models');
const { sendVerificationEmail } = require('../services/emailService');

/**
 * Registrar nueva empresa (supermercado)
 */
const registerCompany = async (req, res) => {
  try {
    const { companyName, nit, mercantileRegistration, legalRepresentative, email, phone, address } = req.body;

    // Validaciones básicas
    if (!companyName || !nit || !mercantileRegistration || !legalRepresentative || !email) {
      return res.status(400).json({
        success: false,
        message: 'Todos los campos obligatorios son requeridos'
      });
    }

    // Verificar si el NIT ya existe
    const existingCompanyByNit = await Company.findOne({ where: { nit } });
    if (existingCompanyByNit) {
      return res.status(400).json({
        success: false,
        message: 'El NIT ya está registrado en el sistema'
      });
    }

    // Verificar si el email ya existe
    const existingCompanyByEmail = await Company.findOne({ where: { email } });
    if (existingCompanyByEmail) {
      return res.status(400).json({
        success: false,
        message: 'El correo electrónico ya está registrado'
      });
    }

    // Generar token de verificación
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

    // Crear empresa
    const company = await Company.create({
      companyName,
      nit,
      mercantileRegistration,
      legalRepresentative,
      email,
      phone,
      address,
      isActive: false, // Se activa después de verificar email
      emailVerified: false,
      verificationToken,
      verificationTokenExpires
    });

    // Crear usuario admin para la empresa
    const adminPassword = crypto.randomBytes(8).toString('hex'); // Password temporal
    
    const adminUser = await User.create({
      companyId: company.id,
      name: legalRepresentative,
      email: email,
      password: adminPassword,
      role: 'admin'
    });

    // Enviar email de verificación
    const emailResult = await sendVerificationEmail(email, verificationToken, companyName);

    res.status(201).json({
      success: true,
      message: 'Empresa registrada exitosamente. Por favor verifica tu correo electrónico para activar la cuenta.',
      data: {
        companyId: company.id,
        email: company.email,
        adminUserId: adminUser.id,
        // En desarrollo, mostrar el link de verificación
        ...(process.env.NODE_ENV === 'development' && !emailResult.success ? {
          verificationUrl: emailResult.verificationUrl,
          adminPassword: adminPassword
        } : {})
      }
    });
  } catch (error) {
    console.error('Error registrando empresa:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor al registrar la empresa',
      error: error.message
    });
  }
};

/**
 * Verificar correo electrónico
 */
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token de verificación requerido'
      });
    }

    // Buscar empresa por token
    const company = await Company.findOne({
      where: {
        verificationToken: token,
        verificationTokenExpires: {
          [require('sequelize').Op.gt]: new Date()
        }
      }
    });

    if (!company) {
      return res.status(400).json({
        success: false,
        message: 'Token de verificación inválido o expirado'
      });
    }

    // Actualizar estado de la empresa
    await company.update({
      emailVerified: true,
      isActive: true,
      verificationToken: null,
      verificationTokenExpires: null
    });

    res.json({
      success: true,
      message: 'Correo electrónico verificado exitosamente. Tu cuenta ha sido activada.',
      data: {
        companyId: company.id,
        email: company.email,
        companyName: company.companyName
      }
    });
  } catch (error) {
    console.error('Error verificando email:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor al verificar el correo',
      error: error.message
    });
  }
};

/**
 * Login de usuario
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos'
      });
    }

    // Buscar usuario
    const user = await User.findOne({
      where: { email },
      include: [{
        model: Company,
        as: 'company',
        attributes: ['id', 'companyName', 'nit', 'emailVerified', 'isActive']
      }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar si el usuario está activo
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Usuario inactivo'
      });
    }

    // Verificar si la empresa está activa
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

    // Generar token JWT
    const token = jwt.sign(
      { userId: user.id, companyId: user.companyId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '24h' }
    );

    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        company: {
          id: user.company.id,
          companyName: user.company.companyName,
          nit: user.company.nit
        }
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
};

module.exports = {
  registerCompany,
  verifyEmail,
  login
};
