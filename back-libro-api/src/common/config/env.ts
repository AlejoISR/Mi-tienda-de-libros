/*
================================================================================
🔐 CAJA FUERTE DE CONFIGURACIÓN: env.ts (Variables de Entorno)
--------------------------------------------------------------------------------
📝 Tu nota: Es el ÚNICO archivo de todo el proyecto que lee el archivo `.env`
            (`process.env`). Valida que existan los datos y los reparte limpios.

⬅️ VIENE DE:  Lee el archivo `.env` de la raíz del proyecto.
⚙️ QUÉ HACE:  Carga las variables y las convierte al tipo correcto (números o textos):
              - Servidor y PostgreSQL: `PORT`, `DB_*`.
              - Doble JWT: `JWT_SECRET` + `JWT_EXPIRES_IN` (Access, 15m) y
                `JWT_REFRESH_SECRET` + `JWT_REFRESH_EXPIRES_IN` (Refresh, 7d).
              - Google: `GOOGLE_CLIENT_ID` (para verificar los tokens de Google).
➡️ VA HACIA:  `server.ts` (PORT), `pool.ts` (PostgreSQL), `auth.controller.ts` y
              `auth.middleware.ts` (claves JWT) y `google.service.ts` (Client ID).

🗺️ MAPA DEL FLUJO (CONFIG):
   [.env] ➔ ⭐[env.ts] ➔ [server.ts / pool.ts / auth.controller / auth.middleware / google.service]
================================================================================
*/

// Carga automáticamente el archivo .env si existe
try {
  process.loadEnvFile();
} catch {
  // Si no hay archivo .env, usamos los valores por defecto de abajo
}

export const env = {
  // Servidor
  PORT: Number(process.env.PORT) || 3001,

  // PostgreSQL (Docker)
  DB_HOST: process.env.DB_HOST || "localhost",
  DB_PORT: Number(process.env.DB_PORT) || 5433,
  DB_USER: process.env.DB_USER || "postgres",
  DB_PASSWORD: process.env.DB_PASSWORD || "postgres",
  DB_NAME: process.env.DB_NAME || "aprendizaje_db",

  // JWT corto (Access Token): se envía en cada petición como `Authorization: Bearer`
  JWT_SECRET: process.env.JWT_SECRET || "clave_secreta_fallback_desarrollo",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "15m",

  // JWT largo (Refresh Token): vive en cookie httpOnly y solo sirve para /auth/refresh
  // Clave DISTINTA para que nunca pueda usarse como Access Token
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "clave_refresh_fallback_desarrollo",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

  // Google: ID público de nuestra app en Google Cloud (para verificar el `audience`)
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
};

