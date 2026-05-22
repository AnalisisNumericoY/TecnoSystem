const Company = require('./Company');
const User = require('./User');
const Product = require('./Product');
const PaymentMethod = require('./PaymentMethod');
const Sale = require('./Sale');
const SaleDetail = require('./SaleDetail');

// Relaciones
Company.hasMany(User, { foreignKey: 'companyId', as: 'users' });
User.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(Product, { foreignKey: 'companyId', as: 'products' });
Product.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(PaymentMethod, { foreignKey: 'companyId', as: 'paymentMethods' });
PaymentMethod.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

Company.hasMany(Sale, { foreignKey: 'companyId', as: 'sales' });
Sale.belongsTo(Company, { foreignKey: 'companyId', as: 'company' });

User.hasMany(Sale, { foreignKey: 'userId', as: 'sales' });
Sale.belongsTo(User, { foreignKey: 'userId', as: 'user' });

PaymentMethod.hasMany(Sale, { foreignKey: 'paymentMethodId', as: 'sales' });
Sale.belongsTo(PaymentMethod, { foreignKey: 'paymentMethodId', as: 'paymentMethod' });

Sale.hasMany(SaleDetail, { foreignKey: 'saleId', as: 'details' });
SaleDetail.belongsTo(Sale, { foreignKey: 'saleId', as: 'sale' });

Product.hasMany(SaleDetail, { foreignKey: 'productId', as: 'saleDetails' });
SaleDetail.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

module.exports = {
  Company,
  User,
  Product,
  PaymentMethod,
  Sale,
  SaleDetail
};
