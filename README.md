# TiendaFlow - Proyecto 3 Bases de Datos 1

TiendaFlow es una aplicacion web fullstack para gestionar ventas, compras, productos, clientes, proveedores y reportes de una tienda. El Proyecto 3 toma como base funcional el Proyecto 2 y agrega seguridad real en PostgreSQL, stored procedures, ORM y proteccion por roles.

---

## Descripcion general

La aplicacion sigue arquitectura cliente-servidor:

- Frontend: React + Vite
- Backend: Node.js + Express
- Base de datos: PostgreSQL
- ORM: Sequelize
- Contenedores: Docker Compose

Flujo general:

1. Usuario inicia sesion.
2. Backend valida credenciales y genera token JWT.
3. Frontend guarda token y usuario en `localStorage`.
4. Frontend consume `/api` con `Authorization: Bearer <token>`.
5. Backend valida token.
6. Backend ejecuta consultas con `SET LOCAL ROLE <rol>`.
7. PostgreSQL permite o bloquea por `GRANT` y `REVOKE`.

---

## Feedback de Proyecto 2

La primera parte dejo base funcional importante:

- Login con JWT.
- Ventas con validacion de stock.
- Compras con aumento de stock.
- Dashboard y reportes.
- Manejo automatico de clientes por NIT.
- Docker Compose con frontend, backend y base de datos.

Para Proyecto 3 se refactorizo lo temporal de roles en aplicacion. La autorizacion real ahora vive en PostgreSQL; frontend queda como capa visual y backend como puente autenticado hacia permisos DBMS.

---

## Autenticacion y rutas protegidas

Cada request protegido incluye:

```http
Authorization: Bearer <token>
```

Backend usa:

```js
verificarToken
```

Frontend usa:

```jsx
ProtectedRoute
```

Rutas por rol:

| Rol | Vistas |
| --- | --- |
| admin | Dashboard, Productos, Ventas, Compras, Reportes |
| vendedor | Productos, Ventas |
| bodeguero | Productos, Compras |
| auditor | Reportes |
| gerente | Dashboard, Productos, Reportes |

---

## Roles reales en PostgreSQL

El script `app/database/1-schema.sql` crea exactamente 5 roles:

- `admin`
- `vendedor`
- `bodeguero`
- `auditor`
- `gerente`

Tambien aplica:

- `CREATE ROLE`
- `REVOKE`
- `GRANT`
- `GRANT EXECUTE`

Backend activa el rol real con:

```sql
SET LOCAL ROLE <rol>
```

Esto hace que PostgreSQL bloquee llamadas API manuales cuando el rol no tiene permiso.

---

## ORM

El proyecto usa Sequelize para CRUD simple.

Modelos:

- `Producto`
- `Cliente`
- `Proveedor`
- `Categoria`

CRUD ORM:

- `/api/productos`
- `/api/clientes`
- `/api/proveedores`

Los reportes y consultas complejas se mantienen en SQL explicito cuando conviene.

---

## Stored procedures

Procedures incluidos:

- `sp_buscar_o_crear_cliente_nit`
- `sp_crear_venta`
- `sp_crear_compra`
- `sp_obtener_top_productos`
- `sp_productos_stock_bajo`

Cubren:

- parametros `IN` / `INOUT`
- validacion de stock
- manejo de cliente por NIT
- insercion de ventas y compras
- actualizacion de inventario
- reportes desde cursores
- manejo de errores y rollback desde transaccion backend

---

## Manejo de clientes por NIT

Flujo:

1. Usuario ingresa NIT opcional.
2. Backend llama `sp_buscar_o_crear_cliente_nit`.
3. Si existe, usa cliente existente.
4. Si no existe, crea cliente.
5. Si viene vacio, usa `Consumidor Final`.

---

## Logica de negocio

### Ventas

- Valida productos.
- Valida stock.
- Calcula total.
- Inserta `venta`.
- Inserta `detalle_venta`.
- Descuenta stock.
- Usa `sp_crear_venta`.

### Compras

- Valida proveedor.
- Valida productos.
- Inserta `compra`.
- Inserta `detalle_compra`.
- Aumenta stock.
- Usa `sp_crear_compra`.

---

## Endpoints de la API

### Auth

```http
POST /api/auth/login
```

Body:

```json
{
  "correo": "admin@tienda.com",
  "password": "admin123"
}
```

### Productos

```http
GET /api/productos
GET /api/productos/:id
POST /api/productos
PUT /api/productos/:id
DELETE /api/productos/:id
```

### Ventas

```http
GET /api/ventas
POST /api/ventas
```

Body:

```json
{
  "nit": "1234567",
  "productos": [
    {
      "id_producto": 1,
      "cantidad": 1
    }
  ]
}
```

### Compras

```http
GET /api/compras
POST /api/compras
```

Body:

```json
{
  "id_proveedor": 1,
  "productos": [
    {
      "id_producto": 1,
      "cantidad": 1
    }
  ]
}
```

### Clientes

```http
GET /api/clientes
GET /api/clientes/:id
POST /api/clientes
PUT /api/clientes/:id
DELETE /api/clientes/:id
POST /api/clientes/nit
```

### Proveedores

```http
GET /api/proveedores
GET /api/proveedores/:id
POST /api/proveedores
PUT /api/proveedores/:id
DELETE /api/proveedores/:id
```

### Reportes

```http
GET /api/reportes/ganancias
GET /api/reportes/ventas-por-dia
GET /api/reportes/productos-mas-vendidos
GET /api/reportes/stock-bajo
GET /api/reportes/movimientos
```

---

## Base de datos

Tablas principales:

- `cliente`
- `empleado`
- `usuario`
- `categoria`
- `proveedor`
- `producto`
- `venta`
- `detalle_venta`
- `compra`
- `detalle_compra`

Relaciones:

- `venta` usa `cliente` y `empleado`.
- `detalle_venta` usa `venta` y `producto`.
- `compra` usa `proveedor`.
- `detalle_compra` usa `compra` y `producto`.
- `producto` usa `categoria` y `proveedor`.

---

## Ejecucion del proyecto

Requisitos:

- Docker
- Docker Compose

Pasos:

```bash
git clone <URL_DEL_REPO>
cd Proyecto2_Bases-/app
docker compose up --build
```

Para liberar terminal:

```bash
docker compose up --build -d
```

Si ya existe volumen viejo con usuario `proy2`:

```bash
docker compose down -v
docker compose up --build -d
```

Acceso:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:3001
```

Desde red local:

```text
http://IP_DE_TU_PC:5173
```

---

## Usuarios de prueba

| Rol | Correo | Password |
| --- | --- | --- |
| admin | admin@tienda.com | admin123 |
| vendedor | vendedor@tienda.com | vendedor123 |
| bodeguero | bodeguero@tienda.com | bodeguero123 |
| auditor | auditor@tienda.com | auditor123 |
| gerente | gerente@tienda.com | gerente123 |

---

## Comportamiento validado

- Stock se actualiza automaticamente.
- No permite vender sin stock.
- Clientes se manejan automaticamente por NIT.
- Vendedor no puede crear compras.
- Auditor no puede consultar productos por API.
- Auditor no puede crear ventas.
- PostgreSQL devuelve 403 cuando el rol no tiene permiso.
- Frontend oculta vistas segun rol.

---

## Estructura del proyecto

```text
app/
|-- backend/
|   |-- src/
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- models/
|   |   |-- routes/
|   |   `-- utils/
|-- database/
|   |-- 1-schema.sql
|   `-- 2-seeds.sql
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- styles/
|   |   `-- utils/
|   `-- Dockerfile
`-- docker-compose.yml
```
