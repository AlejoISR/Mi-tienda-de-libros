# Mi Tienda de Libros — REST API (Express 5 + TypeScript + PostgreSQL)

API RESTful modular para la gestión de un catálogo de libros con **autenticación JWT**, **control de acceso basado en roles (RBAC)**, **protección contra fuerza bruta (Rate Limiting)**, persistencia en **PostgreSQL (Docker)** y **tests de integración colocados por módulo**.

---

## Stack Tecnológico

| Capa | Tecnología | Uso en el proyecto |
| :--- | :--- | :--- |
| **Runtime & Lenguaje** | Node.js + TypeScript (ESM) | Tipado estático estricto y carga nativa de variables con `process.loadEnvFile()` |
| **Framework HTTP** | Express 5 | Enrutado modular, cadena de middlewares y manejo centralizado de errores |
| **Base de Datos** | PostgreSQL 16 (Docker) + `pg` | Pool de conexiones y consultas parametrizadas (`$1, $2`) contra inyección SQL |
| **Seguridad & Auth** | `bcryptjs` + `jsonwebtoken` | Hashing de contraseñas (`cost 10`), tokens JWT de corta duración (`15m`) y roles (`user` / `admin`) |
| **Testing** | Vitest + Supertest | Tests de integración HTTP reales contra PostgreSQL organizados junto a cada módulo (*Colocated Tests*) |

---

## Arquitectura y Estructura del Proyecto

El proyecto sigue una **arquitectura modular por dominios (`modules/`)**, separando responsabilidades en capas bien definidas y manteniendo `server.ts` desacoplado de `app.ts` para que Supertest pueda ejecutar peticiones HTTP en los tests sin necesidad de abrir un puerto de red.

```text
├── docker-compose.yml                  # Contenedor PostgreSQL 16 persistente
├── package.json                        # Scripts y dependencias
├── tsconfig.json                       # Configuración TypeScript (excluye *.test.ts en build)
└── src/
    ├── server.ts                       # Punto de entrada: ejecuta migraciones y arranca el puerto HTTP
    ├── app.ts                          # Configuración de Express, rutas globales y middleware de errores
    ├── common/
    │   ├── config/
    │   │   └── env.ts                  # Lectura y tipado centralizado de variables de entorno (.env)
    │   └── middlewares/
    │       └── error.middleware.ts     # Captura global de errores no controlados (500)
    ├── database/
    │   ├── pool.ts                     # Pool de conexiones a PostgreSQL
    │   └── migrations/
    │       ├── 001_create_books_table.ts  # Tabla `books` + datos semilla iniciales
    │       └── 002_create_users_table.ts  # Tabla `users` (con rol) + usuario `admin` inicial
    └── modules/
        ├── auth/                       # Dominio de Autenticación y Autorización
        │   ├── auth.types.ts           # Tipos e interfaces (User, UserRole, JwtPayload...)
        │   ├── auth.routes.ts          # Rutas públicas (/auth/register, /auth/login)
        │   ├── auth.controller.ts      # Registro (bcrypt hash) y Login (firma de JWT con rol)
        │   ├── auth.repository.ts      # Consultas SQL sobre la tabla `users`
        │   ├── auth.middleware.ts      # `authMiddleware` (401) y `requireRole` (403)
        │   ├── login-rate-limit.middleware.ts # Bloqueo temporal tras intentos fallidos (429)
        │   └── tests/
        │       └── auth.test.ts        # Suite de integración de Auth, JWT, Rate Limit y Roles
        └── books/                      # Dominio de Libros (CRUD protegido)
            ├── book.types.ts           # Tipos e interfaces del dominio Book
            ├── book.routes.ts          # Rutas protegidas con JWT + permisos por rol
            ├── book.validation.middleware.ts # Validación de parámetros `:id` y body (400)
            ├── book.controller.ts      # Gestión HTTP (req/res y códigos de estado)
            ├── book.service.ts         # Lógica de negocio del catálogo
            ├── book.repository.ts      # Consultas SQL parametrizadas sobre `books`
            └── tests/
                └── books.test.ts       # Suite de integración CRUD con roles user/admin
```

---

## Decisiones Técnicas Clave

### 1. Separación de `server.ts` y `app.ts`
- **`app.ts`** construye y exporta la aplicación Express con sus middlewares y rutas sin ejecutar `app.listen()`.
- **`server.ts`** inicializa las tablas en PostgreSQL y levanta el servidor en el puerto configurado.
- **Ventaja:** Los tests de integración importan `app` directamente con Supertest sin colisiones de puertos ni servidores colgados en segundo plano.

### 2. Flujo de Seguridad: Autenticación (`401`) vs Autorización (`403`)
1. **Hashing seguro (`bcryptjs`):** Nunca se almacenan contraseñas en texto plano; se guarda únicamente su hash con *salt* automático (`cost = 10`).
2. **JWT de corta vida (`15m`):** Al iniciar sesión en `POST /auth/login`, el servidor firma un token con `{ userId, email, role }` y expiración de 15 minutos.
3. **`authMiddleware` (`401 Unauthorized`):** Verifica la cabecera `Authorization: Bearer <token>`, comprueba la firma criptográfica y la fecha de expiración, e inyecta los datos del usuario en `req.user`.
4. **`requireRole("admin")` (`403 Forbidden`):** Comprueba el rol incluido en `req.user.role`. Distingue semánticamente entre *no estar autenticado* (`401`) y *no tener permisos suficientes* (`403`).

### 3. Protección contra Fuerza Bruta (Login Rate Limiter)
- El middleware `loginRateLimiter` monitoriza los intentos fallidos (`401`) en `POST /auth/login`.
- Al alcanzar **5 intentos fallidos consecutivos**, bloquea nuevas peticiones durante **2 minutos** devolviendo `429 Too Many Requests` antes de consultar PostgreSQL o ejecutar `bcrypt.compare`.
- Si el usuario acierta sus credenciales antes del límite, el contador se reinicia automáticamente.

### 4. Colocated Tests (Tests junto a cada módulo)
- Cada módulo mantiene su propia carpeta `tests/` (`src/modules/auth/tests/` y `src/modules/books/tests/`), facilitando escalar el proyecto y localizar rápidamente las pruebas de cada dominio.
- `tsconfig.json` excluye `src/**/*.test.ts` de la compilación de producción (`npm run build`), mientras Vitest los descubre y ejecuta de forma nativa.

---

## Endpoints de la API y Matriz de Permisos

### Módulo de Autenticación (`/auth`)

| Método | Ruta | Acceso | Descripción | Respuestas principales |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Público | Registra un nuevo usuario con rol `"user"` por defecto | `201` Creado · `400` Datos inválidos · `409` Email duplicado |
| `POST` | `/auth/login` | Público *(con Rate Limit)* | Valida credenciales y devuelve el token JWT (`15m`) | `200` Token JWT · `401` Credenciales inválidas · `429` Bloqueado (2 min) |

### Módulo de Libros (`/books`)

Todas las rutas de `/books` requieren cabecera `Authorization: Bearer <token>`.

| Método | Ruta | Roles permitidos | Descripción | Respuestas principales |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/books` | `user`, `admin` | Lista todos los libros ordenados por ID | `200` OK · `401` Sin token / inválido |
| `GET` | `/books/:id` | `user`, `admin` | Obtiene el detalle de un libro por su ID | `200` OK · `400` ID inválido · `401` No autenticado · `404` No existe |
| `POST` | `/books` | `user`, `admin` | Crea un nuevo libro en el catálogo | `201` Creado · `400` Body inválido · `401` No autenticado |
| `PUT` | `/books/:id` | **Solo `admin`** | Actualiza título y/o autor de un libro | `200` OK · `401` No autenticado · `403` Rol insuficiente · `404` No existe |
| `DELETE` | `/books/:id` | **Solo `admin`** | Elimina un libro del catálogo | `200` Eliminado · `401` No autenticado · `403` Rol insuficiente · `404` No existe |

---

## Puesta en Marcha en Local

### 1. Requisitos previos
- **Node.js** (v20.12+ o superior, soporte nativo para `process.loadEnvFile()`)
- **Docker Desktop** (para levantar PostgreSQL)

### 2. Configurar variables de entorno
Crea un archivo `.env` en la raíz del proyecto con la siguiente estructura:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=aprendizaje_db
JWT_SECRET=reemplazar_por_clave_secreta_segura
JWT_EXPIRES_IN=15m
```

### 3. Levantar la base de datos PostgreSQL
```bash
docker compose up -d
```

### 4. Instalar dependencias y arrancar en desarrollo
```bash
npm install
npm run dev
```
Al iniciar, el servidor crea automáticamente las tablas `books` y `users` si no existen e inserta el catálogo semilla junto con el usuario administrador inicial (`admin@libreria.com`).

---

## Ejecución de Tests

Con el contenedor de PostgreSQL encendido (`docker compose up -d`), ejecuta la suite completa de integración:

```bash
npm test
```

La suite ejecuta **19 tests de integración** divididos en 2 archivos:
- **`src/modules/auth/tests/auth.test.ts` (10 tests):** Registro con verificación de hash `bcrypt` en base de datos, rechazo de duplicados (`409`), login correcto/incorrecto (`200`/`401`), rutas protegidas sin token / token falso / token caducado (`401`), bloqueo por fuerza bruta al 6.º intento (`429`) y restricción de rol `user` frente a `PUT`/`DELETE` (`403`).
- **`src/modules/books/tests/books.test.ts` (9 tests):** Flujo completo CRUD validando lectura y creación como usuario estándar (`user`) y edición/borrado con credenciales de administrador (`admin`), además de validaciones de IDs y datos inválidos (`400` / `404`).

---

## Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor en modo desarrollo con recarga automática (`tsx watch`) |
| `npm test` | Ejecuta todos los tests de integración con Vitest y Supertest |
| `npm run build` | Compila el código TypeScript a JavaScript en la carpeta `dist/` |
| `npm start` | Ejecuta la versión compilada de producción (`node dist/server.js`) |
