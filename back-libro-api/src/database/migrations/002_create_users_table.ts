/*
================================================================================
🏗️ MIGRACIÓN DE BASE DE DATOS: 002_create_users_table.ts (Tabla de Usuarios)
--------------------------------------------------------------------------------
📝 Tu nota: Crea la tabla `users` en PostgreSQL con `email`, `password_hash`
            (nunca texto plano), `role` ('user' por defecto o 'admin') y
            `google_id`, e inserta el usuario administrador inicial.

⬅️ VIENE DE:  `src/server.ts` (al arrancar) usando `src/database/pool.ts`.
⚙️ QUÉ HACE:  1. `CREATE TABLE IF NOT EXISTS users (...)`.
              2. `ALTER TABLE` para asegurar la columna `role`.
              3. `password_hash` pasa a admitir `NULL` (usuarios solo de Google).
              4. Añade `google_id VARCHAR(255) UNIQUE` (varios `NULL` permitidos,
                 pero una cuenta de Google nunca en dos usuarios).
              5. Crea el usuario `admin` inicial si no existe.
➡️ VA HACIA:  Deja lista la tabla para `src/modules/auth/auth.repository.ts`.

🗺️ MAPA DEL FLUJO (ARRANQUE BD):
   [server.ts] ➔ ⭐[002_create_users_table.ts] ➔ [pool.ts] ➔ (PostgreSQL: tabla `users`)
================================================================================
*/

import bcrypt from "bcryptjs";
import { pool } from "../pool.js";

export const initUsersTable = async (): Promise<void> => {
  // 1. Crea la tabla si el proyecto arranca desde cero
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  // 2. Asegura la columna `role` en tablas creadas antes de añadir los roles
  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'user';
  `);

  // 3. Permite password_hash nulo (los usuarios que entran con Google no tienen contraseña)
  await pool.query(`
    ALTER TABLE users
    ALTER COLUMN password_hash DROP NOT NULL;
  `);

  // 4. Guarda el identificador único de Google (`sub`) para vincular la cuenta
  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
  `);


  // 5. Crea un usuario administrador inicial si todavía no existe

const adminEmail = "admin@libreria.com";
const existingAdmin = await pool.query("SELECT id FROM users WHERE email = $1", [adminEmail]);

    if(existingAdmin.rows.length === 0){
        const adminHAsh = await bcrypt.hash("Admin1234",10);
        await pool.query(
            "INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING",
            [adminEmail, adminHAsh, "admin"]
        );
        console.log("[DB] Usuario administrador inicial creado.");
    }
    console.log("[DB] Tabla 'users' lista.");
};