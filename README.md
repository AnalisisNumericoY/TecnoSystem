# 🛒 SuperMarket ERP

Sistema ERP para supermercados con carnicería, incluyendo punto de venta (POS) para cajeras.

## 🚀 Características

- **Registro de Empresas**: Los dueños de supermercados se registran con NIT, matrícula mercantil y representante legal
- **Verificación por Email**: Validación de cuenta mediante enlace enviado al correo
- **Autenticación JWT**: Login seguro con roles (admin, manager, cashier)
- **Gestión de Productos**: 
  - Precio de compra y precio de venta
  - Control de stock e inventario
  - Categorías incluyendo carnicería
- **Punto de Venta (POS)**: Interfaz para cajeras en la fila de pago
- **Medios de Pago**: Configuración de múltiples métodos (efectivo, tarjeta, transferencia)
- **Historial de Ventas**: Registro completo de todas las transacciones

## 📁 Estructura del Proyecto

```
supermarket-erp/
├── src/
│   ├── config/
│   │   └── database.js       # Configuración PostgreSQL
│   ├── models/
│   │   ├── Company.js        # Modelo de empresa
│   │   ├── User.js           # Modelo de usuario
│   │   ├── Product.js        # Modelo de producto
│   │   ├── Sale.js           # Modelo de venta
│   │   ├── SaleDetail.js     # Modelo de detalle de venta
│   │   ├── PaymentMethod.js  # Modelo de método de pago
│   │   └── index.js          # Relaciones entre modelos
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── saleController.js
│   │   └── paymentMethodController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── sales.js
│   │   ├── paymentMethods.js
│   │   └── index.js
│   ├── middleware/
│   │   └── auth.js           # Autenticación JWT
│   ├── services/
│   │   └── emailService.js   # Envío de emails
│   └── app.js                # Punto de entrada
├── public/
│   └── index.html            # Frontend (POS)
├── .env                      # Variables de entorno
└── package.json
```

## 🛠️ Instalación

### 1. Prerrequisitos

- Node.js >= 18
- PostgreSQL >= 14

### 2. Configurar Base de Datos

Crea la base de datos en PostgreSQL:

```sql
CREATE DATABASE supermarket_erp;
```

### 3. Configurar Variables de Entorno

Edita el archivo `.env`:

```env
# PostgreSQL Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=supermarket_erp
DB_USER=postgres
DB_PASSWORD=tu_password

# JWT Secret
JWT_SECRET=tu_secreto_super_seguro

# Email Configuration (para verificación)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_password_de_aplicacion

# Server
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 4. Instalar Dependencias

```bash
npm install
```

### 5. Ejecutar la Aplicación

**Desarrollo:**
```bash
npm run dev
```

**Producción:**
```bash
npm start
```

## 🌐 Acceso a la Aplicación

Una vez ejecutado el servidor, abre tu navegador en:

**http://localhost:3000**

## 📝 Flujo de Uso

### 1. Registrar Empresa

1. Ve a la sección "Registrar Empresa"
2. Completa los datos:
   - Nombre de la empresa
   - NIT
   - Matrícula mercantil
   - Representante legal
   - Email
3. El sistema enviará un email de verificación
4. En desarrollo, el link se muestra en consola y en la alerta

### 2. Verificar Email

1. Copia el token de verificación
2. Ve a la sección "Verificar Email"
3. Ingresa el token y confirma

### 3. Iniciar Sesión

1. Usa el email registrado
2. La contraseña se muestra en consola después del registro (en desarrollo)

### 4. Configurar Métodos de Pago

Antes de vender, crea métodos de pago desde la API:

```bash
curl -X POST http://localhost:3000/api/payment-methods \
  -H "Authorization: Bearer TU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Efectivo", "type": "cash"}'
```

### 5. Crear Productos

1. Ve a la sección "Productos"
2. Click en "+ Nuevo Producto"
3. Completa los datos incluyendo categoría (carnicería, abarrotes, etc.)

### 6. Usar el Punto de Venta (POS)

1. Selecciona productos del grid
2. Se agregan al carrito
3. Elige método de pago
4. Click en "Procesar Venta"

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar empresa
- `POST /api/auth/verify-email` - Verificar email
- `POST /api/auth/login` - Login

### Productos
- `GET /api/products` - Listar productos
- `POST /api/products` - Crear producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto
- `PATCH /api/products/:id/stock` - Actualizar stock

### Ventas
- `GET /api/sales` - Listar ventas
- `POST /api/sales` - Crear venta (POS)
- `GET /api/sales/:id` - Obtener venta
- `POST /api/sales/:id/cancel` - Cancelar venta

### Métodos de Pago
- `GET /api/payment-methods` - Listar métodos
- `POST /api/payment-methods` - Crear método
- `PUT /api/payment-methods/:id` - Actualizar método
- `DELETE /api/payment-methods/:id` - Eliminar método

## 🔐 Roles de Usuario

- **admin**: Acceso completo al sistema
- **manager**: Gestión de productos, ventas y configuración
- **cashier**: Solo punto de venta (POS)

## 📦 Categorías de Productos

- Abarrotes
- Lácteos
- **Carnicería** ⭐
- Verdulería
- Panadería
- Bebidas
- Limpieza
- Otros

## 🧪 Probar con cURL

### Registrar empresa:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Mi Supermercado",
    "nit": "900123456",
    "mercantileRegistration": "12345",
    "legalRepresentative": "Juan Pérez",
    "email": "juan@supermercado.com"
  }'
```

### Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "juan@supermercado.com",
    "password": "password123"
  }'
```

## 📄 Licencia

ISC

---

**¡Listo para usar en tu supermercado!** 🎉
