/*
================================================================================
📍 PASO 3 DE 7 (MÓDULO BOOKS): book.routes.ts (El Recepcionista / Mapa de URLs)
--------------------------------------------------------------------------------
📝 Tu nota: `GET /books` y `GET /books/:id` son PÚBLICOS (cualquiera puede ver el
            catálogo de la tienda). `POST` exige JWT (`authMiddleware` -> 401), y
            `PUT` / `DELETE` exigen además `requireRole("admin")` (permisos -> 403).

⬅️ VIENE DE:  Paso 2 -> `src/app.ts` (cuando llega una petición a `/books`).
⚙️ QUÉ HACE:  1. Permite `GET /books` y `GET /books/:id` sin login (catálogo público).
              2. Exige JWT válido en `POST`, `PUT` y `DELETE` (`authMiddleware` -> 401).
              3. Restringe `PUT` y `DELETE` solo a `admin` (`requireRole("admin")` -> 403).
              4. Valida IDs/Body con `book.validation.middleware.ts` (-> 400).
              5. Llama a la función correspondiente de `book.controller.ts`.
➡️ VA HACIA:  `auth.middleware.ts` (`authMiddleware` / `requireRole`) ➔ `book.validation.middleware.ts` ➔ `book.controller.ts`

🗺️ MAPA DEL FLUJO (RUTAS PROTEGIDAS):
   [1. server] ➔ [2. app] ➔ ⭐[3. book.routes] ➔ [4. authMiddleware + requireRole] ➔ [4.5 validation] ➔ [5. controller] ➔ [6. service] ➔ [7. repository]
================================================================================
*/

import { Router } from "express";
import { getBooks, getBookById, createBook, updateBook, deleteBook } from "./book.controller.js";
import { validateBookId, validateCreateBook } from "./book.validation.middleware.js";
import { authMiddleware, requireRole } from "../auth/auth.middleware.js";

const router = Router();

router.get("/books", getBooks);                                                                         // Público: cualquiera puede ver el catálogo
router.get("/books/:id", validateBookId, getBookById);                                                  // Público: detalle de libro
router.post("/books", authMiddleware, validateCreateBook, createBook);                                  // 1º JWT (user/admin), 2º Validador (Body), 3º Controlador
router.put("/books/:id", authMiddleware, requireRole("admin"), validateBookId, updateBook);             // 1º JWT, 2º Solo Admin (403), 3º Validador (ID), 4º Controlador
router.delete("/books/:id", authMiddleware, requireRole("admin"), validateBookId, deleteBook);          // 1º JWT, 2º Solo Admin (403), 3º Validador (ID), 4º Controlador

export default router;
