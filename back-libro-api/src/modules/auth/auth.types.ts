/*
================================================================================
📘 CONTRATOS DE DATOS: auth.types.ts (Tipos del Módulo Auth)
--------------------------------------------------------------------------------
📝 Tu nota: Archivo transversal (sin paso numérico): define los moldes de datos
            que comparten `auth.repository`, `auth.controller` y `auth.middleware`.
            `PublicUser` nunca incluye `password_hash` para no filtrarlo nunca.
            `User` refleja la tabla `users`: `password_hash` y `google_id` pueden
            ser `null` (usuario solo de Google / usuario que nunca usó Google).
            `JwtPayload` = contenido del JWT corto; `RefreshTokenPayload` = del largo.

⬅️ USADO POR: `auth.repository.ts`, `auth.controller.ts` y `auth.middleware.ts`.

🗺️ MAPA DEL FLUJO (TIPOS AUTH):
   ⭐[auth.types.ts] ➔ [auth.middleware / auth.controller / auth.repository]
================================================================================
*/

export type UserRole = "user" | "admin";

// Fila completa de la tabla `users` (solo se usa dentro del backend)
export interface User {
  id: number;
  email: string;
  password_hash: string | null; // null = usuario que solo entra con Google (sin contraseña)
  google_id?: string | null;    // null = usuario que nunca ha usado Google
  role: UserRole;
  created_at: Date;
}

export interface PublicUser{
    id: number;
    email: string;
    role: UserRole;
}

export interface AuthCredentials {
    email: string;
    password: string;
}

// Contenido del JWT corto (Access Token, 15m): datos para no consultar la BD en cada petición
export interface JwtPayload {
    userId: number;
    email: string;
    role: UserRole;
}

// Contenido del JWT largo (Refresh Token, 7d): solo el id, para leer datos frescos de la BD al renovar
export interface RefreshTokenPayload{
    userId: number;
}
