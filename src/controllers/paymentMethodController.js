const { PaymentMethod } = require('../models');

/**
 * Obtener todos los métodos de pago
 */
const getPaymentMethods = async (req, res) => {
  try {
    const companyId = req.company.id;

    const paymentMethods = await PaymentMethod.findAll({
      where: { companyId },
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: { paymentMethods }
    });
  } catch (error) {
    console.error('Error obteniendo métodos de pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener métodos de pago',
      error: error.message
    });
  }
};

/**
 * Crear método de pago
 */
const createPaymentMethod = async (req, res) => {
  try {
    const { name, type } = req.body;
    const companyId = req.company.id;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Nombre del método de pago requerido'
      });
    }

    const paymentMethod = await PaymentMethod.create({
      companyId,
      name,
      type: type || 'cash'
    });

    res.status(201).json({
      success: true,
      message: 'Método de pago creado exitosamente',
      data: { paymentMethod }
    });
  } catch (error) {
    console.error('Error creando método de pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear método de pago',
      error: error.message
    });
  }
};

/**
 * Actualizar método de pago
 */
const updatePaymentMethod = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.company.id;
    const { name, type, isActive } = req.body;

    const paymentMethod = await PaymentMethod.findOne({
      where: { id, companyId }
    });

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Método de pago no encontrado'
      });
    }

    await paymentMethod.update({
      name: name || paymentMethod.name,
      type: type || paymentMethod.type,
      isActive: isActive !== undefined ? isActive : paymentMethod.isActive
    });

    res.json({
      success: true,
      message: 'Método de pago actualizado exitosamente',
      data: { paymentMethod }
    });
  } catch (error) {
    console.error('Error actualizando método de pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar método de pago',
      error: error.message
    });
  }
};

/**
 * Eliminar método de pago (soft delete)
 */
const deletePaymentMethod = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.company.id;

    const paymentMethod = await PaymentMethod.findOne({
      where: { id, companyId }
    });

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Método de pago no encontrado'
      });
    }

    await paymentMethod.update({ isActive: false });

    res.json({
      success: true,
      message: 'Método de pago eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando método de pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar método de pago',
      error: error.message
    });
  }
};

module.exports = {
  getPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  deletePaymentMethod
};
