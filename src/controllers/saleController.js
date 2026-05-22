const { Sale, SaleDetail, Product, PaymentMethod, User } = require('../models');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

/**
 * Crear nueva venta (POS)
 */
const createSale = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { items, paymentMethodId, discount = 0, tax = 0, notes } = req.body;
    const companyId = req.company.id;
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere al menos un producto en la venta'
      });
    }

    if (!paymentMethodId) {
      return res.status(400).json({
        success: false,
        message: 'Método de pago requerido'
      });
    }

    // Verificar método de pago
    const paymentMethod = await PaymentMethod.findOne({
      where: { id: paymentMethodId, companyId }
    });

    if (!paymentMethod) {
      return res.status(404).json({
        success: false,
        message: 'Método de pago no encontrado'
      });
    }

    // Calcular totales y verificar stock
    let subtotal = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await Product.findOne({
        where: { id: item.productId, companyId },
        transaction
      });

      if (!product) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: `Producto no encontrado: ${item.productId}`
        });
      }

      if (!product.isActive) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Producto inactivo: ${product.name}`
        });
      }

      if (product.stock < item.quantity) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}`
        });
      }

      const itemSubtotal = product.salePrice * item.quantity;
      subtotal += itemSubtotal;

      saleItems.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.salePrice,
        subtotal: itemSubtotal
      });
    }

    const total = subtotal + tax - discount;

    // Crear venta
    const sale = await Sale.create({
      companyId,
      userId,
      paymentMethodId,
      subtotal,
      tax,
      discount,
      total,
      status: 'completed',
      notes
    }, { transaction });

    // Crear detalles de venta y actualizar stock
    for (const item of saleItems) {
      await SaleDetail.create({
        saleId: sale.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal
      }, { transaction });

      // Actualizar stock
      await Product.update(
        { stock: sequelize.literal(`stock - ${item.quantity}`) },
        {
          where: { id: item.productId },
          transaction
        }
      );
    }

    await transaction.commit();

    // Obtener venta completa con detalles
    const completeSale = await Sale.findByPk(sale.id, {
      include: [
        { model: SaleDetail, as: 'details', include: [{ model: Product, as: 'product' }] },
        { model: PaymentMethod, as: 'paymentMethod' },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Venta registrada exitosamente',
      data: { sale: completeSale }
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Error creando venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar la venta',
      error: error.message
    });
  }
};

/**
 * Obtener ventas de la empresa
 */
const getSales = async (req, res) => {
  try {
    const { startDate, endDate, status, page = 1, limit = 20 } = req.query;
    const companyId = req.company.id;

    const where = { companyId };

    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    if (status) {
      where.status = status;
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await Sale.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: PaymentMethod, as: 'paymentMethod' }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: {
        sales: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error obteniendo ventas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener ventas',
      error: error.message
    });
  }
};

/**
 * Obtener una venta por ID
 */
const getSaleById = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.company.id;

    const sale = await Sale.findOne({
      where: { id, companyId },
      include: [
        { model: SaleDetail, as: 'details', include: [{ model: Product, as: 'product' }] },
        { model: PaymentMethod, as: 'paymentMethod' },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
    }

    res.json({
      success: true,
      data: { sale }
    });
  } catch (error) {
    console.error('Error obteniendo venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener venta',
      error: error.message
    });
  }
};

/**
 * Cancelar venta
 */
const cancelSale = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { id } = req.params;
    const companyId = req.company.id;

    const sale = await Sale.findOne({
      where: { id, companyId },
      include: [{ model: SaleDetail, as: 'details' }],
      transaction
    });

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Venta no encontrada'
      });
    }

    if (sale.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Solo se pueden cancelar ventas completadas'
      });
    }

    // Actualizar estado de venta
    await sale.update({ status: 'cancelled' }, { transaction });

    // Devolver stock
    for (const detail of sale.details) {
      await Product.update(
        { stock: sequelize.literal(`stock + ${detail.quantity}`) },
        {
          where: { id: detail.productId },
          transaction
        }
      );
    }

    await transaction.commit();

    res.json({
      success: true,
      message: 'Venta cancelada exitosamente'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Error cancelando venta:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cancelar venta',
      error: error.message
    });
  }
};

module.exports = {
  createSale,
  getSales,
  getSaleById,
  cancelSale
};
