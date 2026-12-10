/*
================================================================================
📍 PASO 2 DE 7: app.ts (La Puerta Principal de Express)
--------------------------------------------------------------------------------
📝 Tu nota: Este archivo no abre ningún puerto por sí solo; configura los filtros
            y apunta a las carpetas de rutas. Permite hacer tests con Supertest
            sin ocupar el puerto 3001.

⬅️ VIENE DE:  Paso 1 -> `src/server.ts` (o desde Vitest/Supertest en los tests).
⚙️ QUÉ HACE:  1. Activa `cookieParser()` para leer cookies `httpOnly` (Refresh Token).
              2. Activa `express.json()` para entender datos JSON en `req.body`.
              3. Sirve la carpeta `public/` (tu frontend HTML/JS).
              4. Envía `/auth/*` a `authRoutes` (público) y `/books/*` a `bookRoutes` (protegido).
              5. Registra `errorHandler` al final como red de seguridad 500.
➡️ VA HACIA:  Paso 3 -> `auth.routes.ts` (registro/login) o `book.routes.ts` (libros con JWT).

🗺️ MAPA DEL FLUJO:
   [1. server.ts] ➔ ⭐[2. app.ts] ➔ [3. auth/book.routes] ➔ [4. auth.middleware] ➔ [5. controller] ➔ [6. service] ➔ [7. repository]
================================================================================
*/

import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./modules/auth/auth.routes.js";
import bookRoutes from "./modules/books/book.routes.js";
import { errorHandler } from "./common/middlewares/error.middleware.js";

const app = express();

// Permite leer cookies enviadas por el navegador en `req.cookies` (necesario para el Refresh Token)
app.use(cookieParser());
app.use(express.json());
app.use(express.static("public"));

app.use(authRoutes);
app.use(bookRoutes);
app.use(errorHandler);

export default app;
