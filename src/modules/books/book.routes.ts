/*
================================================================================
📍 PASO 3 DE 7 (MÓDULO BOOKS): book.routes.ts (El Recepcionista / Mapa de URLs)
--------------------------------------------------------------------------------
📝 Tu nota: Enruta `/books` pasando PRIMERO por el portero de sesión (`authMiddleware`),
            después por el validador de datos (`validateBookId` / `validateCreateBook`)
            y por último al controlador.

⬅️ VIENE DE:  Paso 2 -> `src/app.ts` (cuando llega una petición a `/books`).
⚙️ QUÉ HACE:  1. Protege las 5 rutas con `authMiddleware` (exige JWT válido -> 401 si falla).
              2. Valida IDs/Body con `book.validation.middleware.ts` (-> 400 si falla).
              3. Llama a la función correspondiente de `book.controller.ts`.
➡️ VA HACIA:  Paso 4 -> `auth.middleware.ts` ➔ `book.validation.middleware.ts` ➔ `book.controller.ts`

🗺️ MAPA DEL FLUJO (RUTAS PROTEGIDAS):
   [1. server] ➔ [2. app] ➔ ⭐[3. book.routes] ➔ [4. auth.middleware] ➔ [4.5 validation] ➔ [5. controller] ➔ [6. service] ➔ [7. repository]
================================================================================
*/

import { Router } from "express";
import { getBooks, getBookById, createBook, updateBook, deleteBook } from "./book.controller.js";
import { validateBookId, validateCreateBook } from "./book.validation.middleware.js";
import { authMiddleware } from "../auth/auth.middleware.js";

const router = Router();

router.get("/books", authMiddleware, getBooks);                                   // 1º Portero (JWT), 2º Camarero
router.get("/books/:id", authMiddleware, validateBookId, getBookById);            // 1º Portero (JWT), 2º Validador (ID), 3º Camarero
router.post("/books", authMiddleware, validateCreateBook, createBook);            // 1º Portero (JWT), 2º Validador (Body), 3º Camarero
router.put("/books/:id", authMiddleware, validateBookId, updateBook);             // 1º Portero (JWT), 2º Validador (ID), 3º Camarero
router.delete("/books/:id", authMiddleware, validateBookId, deleteBook);          // 1º Portero (JWT), 2º Validador (ID), 3º Camarero

export default router;
