/*
================================================================================
🏗️ MIGRACIÓN DE BASE DE DATOS: 002_create_users_table.ts (Tabla de Usuarios)
--------------------------------------------------------------------------------
📝 Tu nota: Crea la tabla `users` en PostgreSQL si todavía no existe para guardar
            el email y la contraseña HASHEADA (nunca en texto plano).

⬅️ VIENE DE:  Usa `src/database/pool.ts` para hablar con PostgreSQL.
⚙️ QUÉ HACE:  Ejecuta `CREATE TABLE IF NOT EXISTS users (...)`.
➡️ VA HACIA:  Deja lista la tabla para `src/modules/auth/auth.repository.ts`.
================================================================================
*/

import { pool } from "../pool.js";

export const initUsersTable = async(): Promise<void> =>{
    await pool.query(`
        CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
        );
        `);
        console.log("[DB] Tabla 'users' lista.");
};