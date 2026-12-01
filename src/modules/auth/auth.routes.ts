/*
================================================================================
📍 PASO 3 DE 6 (MÓDULO AUTH): auth.routes.ts (Mapa de URLs de Autenticación)
--------------------------------------------------------------------------------
📝 Tu nota: Define las únicas rutas públicas de la API: registro y login.
            No llevan `authMiddleware` porque aquí es donde el usuario consigue
            su token JWT por primera vez.

⬅️ VIENE DE:  Paso 2 -> `src/app.ts` (cuando llega una petición a `/auth/*`).
⚙️ QUÉ HACE:  Envía `POST /auth/register` y `POST /auth/login` al controlador.
➡️ VA HACIA:  Paso 4 -> `src/modules/auth/auth.controller.ts`

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ ⭐[3. auth.routes] ➔ [4. auth.controller] ➔ [5. auth.service] ➔ [6. auth.repository]
================================================================================
*/

import { Router } from "express";
import { register, login } from "./auth.controller.js";
import { loginRateLimiter } from "./login-rate-limit.middleware.js";

const router = Router();

router.post("/auth/register", register);
router.post("/auth/login", loginRateLimiter, login); // 1º Rate Limiter (5 intentos / 2 min), 2º Camarero

export default router;