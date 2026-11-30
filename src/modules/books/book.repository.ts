/*
================================================================================
📍 PASO 6 DE 6: book.repository.ts (El Almacenero / Acceso a Datos)
--------------------------------------------------------------------------------
📝 Tu nota: Este archivo es el único que sabe dónde y cómo se guardan los datos.
            Se encarga de interactuar con PostgreSQL mediante consultas SQL
            parametrizadas (SELECT, INSERT, UPDATE, DELETE).

⬅️ VIENE DE:  Paso 5 -> `src/modules/books/book.service.ts`
⚙️ QUÉ HACE:  Usa `pool.query(...)` para buscar, crear, modificar o borrar el
              libro en PostgreSQL, y devuelve el resultado hacia arriba.
➡️ VA HACIA:  Lee/escribe en PostgreSQL y devuelve el dato a `book.service.ts`
              (que lo sube a `book.controller.ts` -> y de ahí al navegador).

🗺️ MAPA DEL FLUJO:
   [1. server.ts] ➔ [2. app.ts] ➔ [3. book.routes.ts] ➔ [4. book.controller.ts] ➔ [5. book.service.ts] ➔ ⭐[6. book.repository.ts] ➔ (PostgreSQL)
================================================================================
*/
import { pool } from "../../database/pool.js";
import { Book, CreateBookInput, UpdateBookInput } from "./book.types.js";

export const findAll = async (): Promise<Book[]> => {
  const result = await pool.query<Book>(
    "SELECT id, name, author, year FROM books ORDER BY id ASC"
  );
  return result.rows;
};

// 2. Buscar un libro por su ID
export const findById = async (id: number): Promise<Book | undefined> => {
  const result = await pool.query<Book>(
    "SELECT id, name, author, year FROM books WHERE id = $1", [id] );
  return result.rows[0];
};

// 3. Crear un libro nuevo en PostgreSQL
export const create = async (input: CreateBookInput): Promise<Book> => {
  const result = await pool.query<Book>(
    "INSERT INTO books (name, author, year) VALUES ($1, $2, $3) RETURNING id, name, author, year",
    [input.name, input.author, input.year]
  );
  return result.rows[0];
};


// 4. Actualizar un libro por su ID

export const update = async (
  id: number,
  input: UpdateBookInput
): Promise<Book | null> => {
  const result = await pool.query<Book>(
    `UPDATE books
     SET name = COALESCE($1, name),
         author = COALESCE($2, author),
         year = COALESCE($3, year)
     WHERE id = $4
     RETURNING id, name, author, year`,
    [input.name ?? null, input.author ?? null, input.year ?? null, id]
  );
  return result.rows[0] ?? null;
};

// 5. Eliminar un libro por su ID
export const remove = async (id: number): Promise<boolean> => {
  const result = await pool.query("DELETE FROM books WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
};
