const { Product, Company } = require('../models');
const { Op } = require('sequelize');

/**
 * Obtener todos los productos de la empresa
 */
const getProducts = async (req, res) => {
  try {
    const { category, search, minStock, page = 1, limit = 20 } = req.query;
    const companyId = req.company.id;

    const where = { companyId };

    if (category) {
      where.category = category;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { sku: { [Op.iLike]: `%${search}%` } },
        { barcode: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (minStock === 'true') {
      where.stock = { [Op.lte]: sequelize.col('minStock') };
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await Product.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      data: {
        products: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          pages: Math.ceil(count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error obteniendo productos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener productos',
      error: error.message
    });
  }
};

/**
 * Obtener un producto por ID
 */
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.company.id;

    const product = await Product.findOne({
      where: { id, companyId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.json({
      success: true,
      data: { product }
    });
  } catch (error) {
    console.error('Error obteniendo producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener producto',
      error: error.message
    });
  }
};

/**
 * Crear nuevo producto
 */
const createProduct = async (req, res) => {
  try {
    const { name, description, sku, barcode, category, purchasePrice, salePrice, stock, minStock, unit } = req.body;
    const companyId = req.company.id;

    // Validaciones
    if (!name || !sku || !purchasePrice || !salePrice) {
      return res.status(400).json({
        success: false,
        message: 'Nombre, SKU, precio de compra y precio de venta son requeridos'
      });
    }

    // Verificar SKU duplicado
    const existingProduct = await Product.findOne({
      where: { sku, companyId }
    });

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: 'El SKU ya existe para esta empresa'
      });
    }

    const product = await Product.create({
      companyId,
      name,
      description,
      sku,
      barcode,
      category: category || 'otros',
      purchasePrice,
      salePrice,
      stock: stock || 0,
      minStock: minStock || 5,
      unit: unit || 'unidad'
    });

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      data: { product }
    });
  } catch (error) {
    console.error('Error creando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear producto',
      error: error.message
    });
  }
};

/**
 * Actualizar producto
 */
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.company.id;
    const updateData = req.body;

    const product = await Product.findOne({
      where: { id, companyId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    // Si se actualiza el SKU, verificar que no exista otro con ese SKU
    if (updateData.sku && updateData.sku !== product.sku) {
      const existingProduct = await Product.findOne({
        where: { sku: updateData.sku, companyId, id: { [Op.ne]: id } }
      });

      if (existingProduct) {
        return res.status(400).json({
          success: false,
          message: 'El SKU ya existe para otro producto'
        });
      }
    }

    await product.update(updateData);

    res.json({
      success: true,
      message: 'Producto actualizado exitosamente',
      data: { product }
    });
  } catch (error) {
    console.error('Error actualizando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar producto',
      error: error.message
    });
  }
};

/**
 * Eliminar producto (soft delete)
 */
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const companyId = req.company.id;

    const product = await Product.findOne({
      where: { id, companyId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    await product.update({ isActive: false });

    res.json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error eliminando producto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar producto',
      error: error.message
    });
  }
};

/**
 * Actualizar stock
 */
const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation } = req.body; // operation: 'add' o 'subtract'
    const companyId = req.company.id;

    const product = await Product.findOne({
      where: { id, companyId }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    let newStock = product.stock;

    if (operation === 'add') {
      newStock += parseInt(quantity);
    } else if (operation === 'subtract') {
      newStock -= parseInt(quantity);
      if (newStock < 0) {
        return res.status(400).json({
          success: false,
          message: 'No hay suficiente stock'
        });
      }
    } else {
      newStock = parseInt(quantity);
    }

    await product.update({ stock: newStock });

    res.json({
      success: true,
      message: 'Stock actualizado exitosamente',
      data: { product }
    });
  } catch (error) {
    console.error('Error actualizando stock:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar stock',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock
};
