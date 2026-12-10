/*
================================================================================
📍 PASO 3 DE 5 (MÓDULO AUTH): auth.routes.ts (Mapa de URLs de Autenticación)
--------------------------------------------------------------------------------
📝 Tu nota: Define las rutas públicas de autenticación: registro, login,
            login con Google, renovación de token (`refresh`) y cierre de sesión (`logout`).
            No llevan `authMiddleware` porque se usan antes de tener un Access Token válido.

⬅️ VIENE DE:  Paso 2 -> `src/app.ts` (cuando llega una petición a `/auth/*`).
⚙️ QUÉ HACE:  Envía `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`
              y `/auth/google` al controlador.
➡️ VA HACIA:  Paso 4 -> `src/modules/auth/auth.controller.ts`

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ ⭐[3. auth.routes] ➔ [4. auth.controller] ➔ [5. auth.repository]
================================================================================
*/

import { Router } from "express";
import { register, login, refresh, logout, googleLogin } from "./auth.controller.js";
import { loginRateLimiter } from "./login-rate-limit.middleware.js";

const router = Router();

router.post("/auth/register", register);              // Crear cuenta con email + contraseña
router.post("/auth/login", loginRateLimiter, login);   // Login normal (anti fuerza bruta delante)
router.post("/auth/refresh", refresh);                // Nuevo Access Token usando la cookie httpOnly
router.post("/auth/logout", logout);                  // Borra la cookie del Refresh Token
router.post("/auth/google", googleLogin);             // Login con Google (recibe el credential)

export default router;