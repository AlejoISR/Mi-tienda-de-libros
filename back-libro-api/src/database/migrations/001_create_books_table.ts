/*
================================================================================
🏗️ MIGRACIÓN DE BASE DE DATOS: 001_create_books_table.ts (El Arquitecto de Tablas)
--------------------------------------------------------------------------------
📝 Tu nota: Este archivo crea la tabla `books` dentro de PostgreSQL si todavía
            no existe, y mete los 5 libros iniciales si la tabla está vacía.

⬅️ VIENE DE:  Usa el cable `src/database/pool.ts` para hablar con PostgreSQL.
⚙️ QUÉ HACE:  1. Ejecuta `CREATE TABLE IF NOT EXISTS books (...)`.
              2. Comprueba cuántos libros hay (`SELECT COUNT(*)`).
              3. Si hay 0 libros, inserta los 5 libros iniciales.
➡️ VA HACIA:  Deja la tabla lista en PostgreSQL para que `book.repository.ts`
              pueda hacer consultas `SELECT`, `INSERT`, `UPDATE` y `DELETE`.

🗺️ MAPA DEL FLUJO (ARRANQUE BD):
   [server.ts] ➔ ⭐[001_create_books_table.ts] ➔ [pool.ts] ➔ (PostgreSQL: tabla `books`)
================================================================================
*/

import { pool } from "../pool.js";

export const initDatabase = async(): Promise<void> => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS books (
    
    id SERIAL PRIMARY KEY,
    name VARCHAR (255) NOT NULL,
    author VARCHAR (255) NOT NULL,
    year INTEGER NOT NULL
    );
    `);

    const countResult = await pool.query("SELECT COUNT(*) FROM books");
    const totalBooks = parseInt(countResult.rows[0].count, 10);

    if(totalBooks === 0){
      await pool.query(`
        
        INSERT INTO books (name, author, year) VALUES
        ('The Great Gatsby', 'F. Scott Fitzgerald', 1925),
        ('TEO', 'Alejandro', 2006),
        ('El principito', 'Antoine de Saint-Exupéry', 1943),
        ('Cien años de soledad', 'Gabriel García Márquez', 1967),
        ('1984', 'George Orwell', 1949);

        `);
        console.log("[DB] Tabla 'books' creada con los datos iniciales.");
    }else{
       console.log(`[DB] Conexion establecida (${totalBooks} registros en 'books').`);
    }
  };
