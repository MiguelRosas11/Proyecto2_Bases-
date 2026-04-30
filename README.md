# TiendaFlow - Sistema de Gestión de Tienda

TiendaFlow es una aplicación web fullstack diseñada para gestionar ventas, compras, productos y reportes de una tienda. El sistema implementa autenticación, control de stock en tiempo real y manejo automático de clientes mediante NIT.

---

## Descripción general

La aplicación sigue una arquitectura cliente-servidor:

- Frontend (React + Vite): interfaz de usuario
- Backend (Node.js + Express): lógica de negocio
- Base de datos (PostgreSQL): persistencia
- Docker: orquestación de servicios

Flujo general:

1. Usuario inicia sesión
2. Se obtiene un token JWT
3. El frontend guarda el token en localStorage
4. Cada request protegida envía el token
5. El backend valida el token
6. Se ejecuta la lógica
7. Se devuelve la respuesta

---

## Autenticación y rutas protegidas

El sistema usa JWT.

Cada request protegida incluye:

    Authorization: Bearer <token>

### Backend

Se usa middleware:

    verificarToken

Este valida:
- existencia del token
- firma válida
- expiración

Si falla:
- 401 → no autenticado

### Frontend

Se usa:

    ProtectedRoute

- Si no hay token → redirige a login
- Si hay token → permite acceso

### Rutas protegidas

- /dashboard
- /productos
- /ventas
- /compras (solo admin)
- /reportes

---

## Manejo de clientes por NIT

El sistema identifica clientes por NIT.

Flujo:

1. Usuario ingresa NIT (opcional)
2. Backend busca en cliente.nit
3. Si existe → usa ese cliente
4. Si no existe → crea uno nuevo
5. Si está vacío → usa:

    id_cliente = 1 (Consumidor Final)

---

## Lógica de negocio

### Ventas

- Valida productos
- Valida stock
- Calcula total
- Inserta en venta
- Inserta en detalle_venta
- Descuenta stock

### Compras

- Selecciona proveedor
- Inserta compra
- Inserta detalle_compra
- Aumenta stock

---

## Endpoints de la API

### Auth

POST /api/auth/login

Body:

{
  "correo": "string",
  "password": "string"
}

---

### Productos

GET /api/productos

---

### Ventas

POST /api/ventas

Body:

{
  "nit": "string (opcional)",
  "productos": [
    {
      "id_producto": number,
      "cantidad": number
    }
  ]
}

GET /api/ventas

---

### Compras

POST /api/compras

Body:

{
  "id_proveedor": number,
  "productos": [
    {
      "id_producto": number,
      "cantidad": number,
      "precio_compra": number
    }
  ]
}

GET /api/compras

---

### Clientes

POST /api/clientes/nit

---

### Reportes

GET /api/reportes/ganancias  
GET /api/reportes/productos-mas-vendidos  
GET /api/reportes/stock-bajo  
GET /api/reportes/movimientos  

---

## Base de datos

Tablas principales:

- cliente (id, nombre, nit)
- empleado
- producto
- proveedor
- venta
- detalle_venta
- compra
- detalle_compra

Relaciones:

- venta → cliente, empleado
- detalle_venta → venta, producto
- compra → proveedor
- detalle_compra → compra, producto

---

## Ejecución del proyecto

Requisitos:

- Docker

Pasos:

1. Clonar:

    git clone <URL_DEL_REPO>
    cd app

2. Ejecutar:

    docker compose up --build

3. Acceder:

Frontend:
http://localhost:5173

Backend:
http://localhost:3001

---

## Usuario de prueba

Correo:
admin@tienda.com

Contraseña:
admin123

Correo:
empleado1@tienda.com

Contraseña:
empleado123

---

## Comportamiento del sistema

- Stock se actualiza automáticamente
- No permite vender sin stock
- Valida datos de entrada
- Usa integridad referencial
- Maneja clientes automáticamente por NIT

---

## Estructura del proyecto

app/
├── backend/
├── frontend/
├── database/
└── docker-compose.yml

