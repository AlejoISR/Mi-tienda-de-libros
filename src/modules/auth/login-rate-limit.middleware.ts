/*
================================================================================
🚦 PROTECCIÓN ANTI-FUERZA BRUTA: login-rate-limit.middleware.ts (Rate Limiter)
--------------------------------------------------------------------------------
📝 Tu nota: Si alguien falla 5 veces seguidas en `POST /auth/login`, bloquea
            nuevos intentos durante 2 minutos y responde `429 Too Many Requests`.

⬅️ VIENE DE:  `src/modules/auth/auth.routes.ts` (colocado delante de `login`).
⚙️ QUÉ HACE:  1. Comprueba si ese email/IP está bloqueado -> devuelve `429`.
              2. Si no está bloqueado, deja pasar a `login` y observa el resultado:
                 - Si falla (`401`): suma 1 intento; al 5º fallo bloquea 2 minutos.
                 - Si entra bien (`200`): limpia el contador de fallos.
➡️ VA HACIA:  `src/modules/auth/auth.controller.ts` (`login`).
================================================================================
*/

import { Request, Response, NextFunction } from "express";

const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 2 * 60 * 1000; // 2 minutos en milisegundos

interface AttemptRecord {
  attempts: number;
  blockedUntil: number;
}

// Almacén en memoria (en producción con varios servidores se usaría Redis)
const loginAttempts = new Map<string, AttemptRecord>();

export const loginRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const key = email || req.ip || "unknown";
  const now = Date.now();

  const record = loginAttempts.get(key);

  // 1. Si está bloqueado y aún no pasaron los 2 minutos -> 429 Too Many Requests
  if (record && record.blockedUntil > now) {
    const secondsLeft = Math.ceil((record.blockedUntil - now) / 1000);
    return res.status(429).json({
      error: `Demasiados intentos fallidos. Espera ${secondsLeft} segundos e inténtalo de nuevo.`,
    });
  }

  // Si ya pasó el tiempo de bloqueo, reiniciamos el registro
  if (record && record.blockedUntil !== 0 && record.blockedUntil <= now) {
    loginAttempts.delete(key);
  }

  // 2. Observamos la respuesta cuando termine el controlador `login`
  res.on("finish", () => {
    if (res.statusCode === 200) {
      // Login exitoso: borramos cualquier fallo previo
      loginAttempts.delete(key);
      return;
    }

    if (res.statusCode === 401) {
      const current = loginAttempts.get(key) || { attempts: 0, blockedUntil: 0 };
      current.attempts += 1;

      if (current.attempts >= MAX_ATTEMPTS) {
        current.blockedUntil = Date.now() + BLOCK_DURATION_MS;
      }

      loginAttempts.set(key, current);
    }
  });

  next();
};
