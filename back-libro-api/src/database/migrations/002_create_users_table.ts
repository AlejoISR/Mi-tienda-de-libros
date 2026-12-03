/*
================================================================================
🏗️ MIGRACIÓN DE BASE DE DATOS: 002_create_users_table.ts (Tabla de Usuarios)
--------------------------------------------------------------------------------
📝 Tu nota: Crea la tabla `users` en PostgreSQL con `email`, `password_hash`
            (nunca texto plano) y `role` ('user' por defecto o 'admin'), e inserta
            el usuario administrador inicial (`admin@libreria.com`).

⬅️ VIENE DE:  `src/server.ts` (al arrancar) usando `src/database/pool.ts`.
⚙️ QUÉ HACE:  1. Ejecuta `CREATE TABLE IF NOT EXISTS users (...)` + `ALTER TABLE` para `role`.
              2. Crea el usuario `admin` inicial con `ON CONFLICT (email) DO NOTHING`.
➡️ VA HACIA:  Deja lista la tabla para `src/modules/auth/auth.repository.ts`.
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

  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'user';
  `);


  // 3. Crea un usuario administrador inicial si todavía no existe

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