/*
================================================================================
📍 PASO 5 DE 5 (MÓDULO AUTH): auth.repository.ts (El Almacenero de Usuarios)
--------------------------------------------------------------------------------
📝 Tu nota: Única capa que habla en SQL con la tabla `users` de PostgreSQL.
            Usa consultas parametrizadas ($1, $2) para evitar SQL Injection.

⬅️ VIENE DE:  Paso 4 -> `src/modules/auth/auth.controller.ts`
⚙️ QUÉ HACE:  - `findUserByEmail`: `SELECT` por email (incluye `google_id`).
              - `createUser`: `INSERT` de email y `password_hash` (registro normal).
              - `findUserById`: `SELECT` por id (usado en `/auth/refresh`).
              - `createGoogleUser`: `INSERT` de email y `google_id` con `password_hash = NULL`.
              - `linkGoogleId`: `UPDATE` que añade `google_id` a un usuario que ya tenía contraseña.
➡️ VA HACIA:  PostgreSQL a través de `src/database/pool.ts` y devuelve la fila al controlador.

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ [3. auth.routes] ➔ [4. auth.controller] ➔ ⭐[5. auth.repository]
================================================================================
*/

import { pool } from "../../database/pool.js";
import { User } from "./auth.types.js";

// Busca un usuario por email (devuelve también `role`, `password_hash` y `google_id`)
// Lo usan register (duplicados), login (contraseña) y googleLogin (¿existe ya?)
export const findUserByEmail = async (email: string): Promise<User | undefined> => {
  const result = await pool.query<User>(
    "SELECT id, email, password_hash, google_id, role, created_at FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0];
};

// Guarda un usuario nuevo (PostgreSQL le asigna `role = 'user'` por defecto)
export const createUser = async (email: string, passwordHash: string): Promise<User> => {
  const result = await pool.query<User>(
    "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, password_hash, role, created_at",
    [email, passwordHash]
  );
  return result.rows[0];
};

// Busca un usuario por su id (para comprobar que sigue activo y leer su rol actualizado en /auth/refresh)
export const findUserById = async (id: number): Promise<User | undefined> => {
  const result = await pool.query<User>(
    "SELECT id, email, password_hash, role, created_at FROM users WHERE id = $1",
    [id]
  );
  return result.rows[0];
};

// Crea un usuario nuevo que entra con Google (sin password_hash, con google_id)
export const createGoogleUser = async (email: string, googleId: string): Promise<User> => {
  const result = await pool.query<User>(
    "INSERT INTO users (email, google_id) VALUES ($1, $2) RETURNING id, email, password_hash, google_id, role, created_at",
    [email, googleId]
  );
  return result.rows[0];
};

// Vincula un google_id a un usuario que ya existía por email y contraseña
export const linkGoogleId = async (userId: number, googleId: string): Promise<User> => {
  const result = await pool.query<User>(
    "UPDATE users SET google_id = $1 WHERE id = $2 RETURNING id, email, password_hash, google_id, role, created_at",
    [googleId, userId]
  );
  return result.rows[0];
};
