/*
================================================================================
📍 PASO 3 DE 7 (MÓDULO BOOKS): book.routes.ts (El Recepcionista / Mapa de URLs)
--------------------------------------------------------------------------------
📝 Tu nota: Enruta `/books` pasando PRIMERO por `authMiddleware` (JWT -> 401),
            en `PUT` y `DELETE` por `requireRole("admin")` (permisos -> 403),
            después por el validador (`400`) y por último al controlador.

⬅️ VIENE DE:  Paso 2 -> `src/app.ts` (cuando llega una petición a `/books`).
⚙️ QUÉ HACE:  1. Exige JWT válido en las 5 rutas (`authMiddleware` -> 401).
              2. Restringe `PUT` y `DELETE` solo a `admin` (`requireRole("admin")` -> 403).
              3. Valida IDs/Body con `book.validation.middleware.ts` (-> 400).
              4. Llama a la función correspondiente de `book.controller.ts`.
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

router.get("/books", authMiddleware, getBooks);                                                         // 1º JWT (user/admin), 2º Controlador
router.get("/books/:id", authMiddleware, validateBookId, getBookById);                                  // 1º JWT (user/admin), 2º Validador (ID), 3º Controlador
router.post("/books", authMiddleware, validateCreateBook, createBook);                                  // 1º JWT (user/admin), 2º Validador (Body), 3º Controlador
router.put("/books/:id", authMiddleware, requireRole("admin"), validateBookId, updateBook);             // 1º JWT, 2º Solo Admin (403), 3º Validador (ID), 4º Controlador
router.delete("/books/:id", authMiddleware, requireRole("admin"), validateBookId, deleteBook);          // 1º JWT, 2º Solo Admin (403), 3º Validador (ID), 4º Controlador

export default router;
