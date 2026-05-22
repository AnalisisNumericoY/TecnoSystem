# 🚀 ERP Supermercado con Docker - Guía Rápida

## ¡Todo listo para usar con Docker!

No necesitas instalar nada en tu computador. Docker se encarga de todo.

### Paso 1: Ejecutar la aplicación

En tu terminal, dentro de la carpeta del proyecto, ejecuta:

```bash
docker-compose up --build
```

Esto va a:
- Crear un contenedor con PostgreSQL (base de datos)
- Crear un contenedor con la aplicación ERP
- Configurar todo automáticamente

### Paso 2: Abrir la aplicación

Una vez veas el mensaje "Server running on port 3000", abre tu navegador en:

**http://localhost:3000**

### Paso 3: Registrarte

1. Haz clic en "Registrarse"
2. Llena los datos de tu supermercado (Nombre, NIT, Matrícula Mercantil, Representante Legal)
3. **Importante**: Como es desarrollo, el link de verificación aparecerá en:
   - La consola de la terminal donde ejecutaste docker-compose
   - O en una alerta en la misma página web
4. Copia el link y pégalo en tu navegador para activar tu cuenta

### Paso 4: Iniciar sesión y usar

¡Listo! Ya puedes:
- ✅ Registrar productos (carnicería, lácteos, etc.)
- ✅ Usar el Punto de Venta (POS)
- ✅ Registrar ventas
- ✅ Configurar medios de pago
- ✅ Ver inventario

---

## Comandos útiles

| Acción | Comando |
|--------|---------|
| Iniciar | `docker-compose up` |
| Detener | `docker-compose down` |
| Ver logs | `docker-compose logs -f` |
| Reiniciar | `docker-compose restart` |
| Eliminar todo | `docker-compose down -v` |

---

## ¿Qué incluye?

- **PostgreSQL 15**: Base de datos robusta y confiable
- **Node.js + Express**: Backend rápido y escalable
- **Frontend integrado**: Interfaz lista para usar en el navegador
- **Autenticación segura**: JWT + verificación por email
- **Módulos completos**: Productos, Ventas, Usuarios, Medios de Pago

---

## Solución de problemas

### Error: Puerto ya en uso
```bash
docker-compose down
docker-compose up --build
```

### Error: No puedo ver la aplicación
Asegúrate de esperar a que aparezca: `Server running on port 3000`

### Error: No llega el email de verificación
En modo desarrollo, el link aparece en:
1. La terminal donde ejecutaste docker-compose (busca "Link de verificación:")
2. O en una alerta emergente en la página de registro

---

## Datos de la base de datos (Docker)

- **Host**: db
- **Puerto**: 5432
- **Usuario**: erpuser
- **Contraseña**: erppassword
- **Base de datos**: supermarket_erp

---

¡Listo! Tu ERP de supermercado está funcionando. 🎉
