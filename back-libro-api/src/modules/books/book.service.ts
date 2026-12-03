/*
================================================================================
📍 PASO 5 DE 6: book.service.ts (El Cocinero / Reglas de Negocio)
--------------------------------------------------------------------------------
📝 Tu nota: Contiene las reglas de negocio y limpia los datos (por ejemplo con .trim())
            antes de mandarlos a guardar. No usa `req`/`res` ni toca PostgreSQL directo.

⬅️ VIENE DE:  Paso 4 -> `src/modules/books/book.controller.ts`
⚙️ QUÉ HACE:  Recibe los datos limpios del controlador, aplica las normas de la
              aplicación (quitar espacios en blanco, etc.) y pide los datos al repositorio.
➡️ VA HACIA:  Paso 6 -> `src/modules/books/book.repository.ts`

🗺️ MAPA DEL FLUJO:
   [1. server.ts] ➔ [2. app.ts] ➔ [3. book.routes.ts] ➔ [4. book.controller.ts] ➔ ⭐[5. book.service.ts] ➔ [6. book.repository.ts]
================================================================================
*/

import * as bookRepository from "./book.repository.js";
import { Book, CreateBookInput, UpdateBookInput } from "./book.types.js";

// 1. Obtener todos los libros
export const getAllBooks = async (): Promise<Book[]> => {
  return await bookRepository.findAll();
};

// 2. Obtener un libro por su ID
export const getBookById = async (id: number): Promise<Book | undefined> => {
  return await bookRepository.findById(id);
};

// 3. Crear un libro nuevo (limpiando espacios en blanco)
export const createBook = async (input: CreateBookInput): Promise<Book> => {
  const cleanInput: CreateBookInput = {
    name: input.name.trim(),
    author: input.author.trim(),
    year: input.year,
  };
  return await bookRepository.create(cleanInput);
};

// 4. Actualizar un libro existente
export const updateBook = async (
  id: number,
  input: UpdateBookInput
): Promise<Book | null> => {
  const cleanInput: UpdateBookInput = {
    ...input,
    ...(input.name ? { name: input.name.trim() } : {}),
    ...(input.author ? { author: input.author.trim() } : {}),
  };
  return await bookRepository.update(id, cleanInput);
};

// 5. Borrar un libro
export const deleteBook = async (id: number): Promise<boolean> => {
  return await bookRepository.remove(id);
};
