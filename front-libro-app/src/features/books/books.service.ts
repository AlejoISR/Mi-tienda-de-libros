/*
================================================================================
📚 SERVICIO DE LIBROS (FRONT): features/books/books.service.ts (CRUD de Libros)
--------------------------------------------------------------------------------
📝 Tu nota: Encapsula las 4 operaciones del catálogo contra `back-libro-api`.
            Ningún componente de libros llama a `fetch()` directamente; todos
            pasan por aquí y de aquí a `shared/api/request.ts` (que adjunta JWT).

⬅️ VIENE DE:  `features/books/BooksPage.tsx`
⚙️ QUÉ HACE:  - `getBooks`: `GET /books` (público, lista el catálogo).
              - `createBook`: `POST /books` (requiere JWT).
              - `updateBook`: `PUT /books/:id` (requiere JWT + rol `admin`).
              - `deleteBook`: `DELETE /books/:id` (requiere JWT + rol `admin`).
➡️ VA HACIA:  `shared/api/request.ts` ➔ Proxy Vite (`/books`) ➔ `back-libro-api` (:3001).

🗺️ MAPA DEL FLUJO (FRONT - BOOKS):
   [BooksPage.tsx] ➔ ⭐[books.service.ts] ➔ [shared/api/request.ts] ➔ (back-libro-api)
================================================================================
*/

import { apiRequest } from "../../shared/api/request";
import type { Book, BookInput } from "../../shared/types";

export function getBooks(): Promise<Book[]> {
  return apiRequest<Book[]>("/books");
}

export function createBook(input: BookInput): Promise<Book> {
  return apiRequest<Book>("/books", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBook(id: number, input: Partial<BookInput>): Promise<Book> {
  return apiRequest<Book>(`/books/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteBook(id: number): Promise<void> {
  return apiRequest<void>(`/books/${id}`, {
    method: "DELETE",
  });
}