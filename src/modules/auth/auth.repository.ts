/*
================================================================================
📍 PASO 6 DE 6 (MÓDULO AUTH): auth.repository.ts (El Almacenero de Usuarios)
--------------------------------------------------------------------------------
📝 Tu nota: Única capa que habla en SQL con la tabla `users` de PostgreSQL.
            Usa consultas parametrizadas ($1, $2) para evitar SQL Injection.

⬅️ VIENE DE:  Paso 5 -> `src/modules/auth/auth.service.ts`
⚙️ QUÉ HACE:  - `findUserByEmail`: `SELECT` por email en la tabla `users`.
              - `createUser`: `INSERT` de email y `password_hash` con `RETURNING`.
➡️ VA HACIA:  PostgreSQL a través de `src/database/pool.ts` y devuelve la fila al servicio.

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ [3. auth.routes] ➔ [4. auth.controller] ➔ [5. auth.service] ➔ ⭐[6. auth.repository]
================================================================================
*/

import { pool } from "../../database/pool.js";
import { User } from "./auth.types.js";

export const findUserByEmail = async (email: string): Promise<User | undefined> =>{
    const result = await pool.query<User>(
        "SELECT id, email, password_hash, created_at FROM users WHERE email = $1",
    [email]
    );
    return result.rows[0];
};

export const createUser = async (email: string, passwordHash: string): Promise<User> => {
  const result = await pool.query<User>(
    "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, password_hash, created_at",
    [email, passwordHash]
  );
  return result.rows[0];
};