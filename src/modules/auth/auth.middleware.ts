/*
================================================================================
🛡️ PASO 4 DE 7 (GUARDIA DE SEGURIDAD): auth.middleware.ts (El Portero del JWT)
--------------------------------------------------------------------------------
📝 Tu nota: Se coloca delante de cualquier ruta protegida (como `/books`).
            Nadie pasa al controlador si no trae un JWT válido y sin caducar.

⬅️ VIENE DE:  Paso 3 -> `book.routes.ts` (o cualquier ruta protegida).
⚙️ QUÉ HACE:  - `authMiddleware`: verifica la cabecera `Authorization: Bearer <token>`
                (firma y caducidad) -> `401` si falla, o guarda `req.user` y llama `next()`.
              - `requireRole(...roles)`: comprueba `req.user.role` -> `403` si no tiene permiso.
➡️ VA HACIA:  Siguiente middleware (`validateBookId` / `validateCreateBook`) o al controlador.

🗺️ MAPA DEL FLUJO (RUTAS PROTEGIDAS):
   [1. server] ➔ [2. app] ➔ [3. book.routes] ➔ ⭐[4. auth.middleware] ➔ [4.5 validation] ➔ [5. controller] ➔ [6. service] ➔ [7. repository]
================================================================================
*/

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../common/config/env.js";
import { JwtPayload, UserRole } from "./auth.types.js";

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Acceso denegado: falta el token de sesión" });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verifica firma y expiración del JWT usando la clave secreta
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ error: "Token expirado. Inicia sesión de nuevo." });
    }
    return res.status(401).json({ error: "Token inválido" });
  }
};

// Segundo portero: comprueba si el rol dentro del JWT tiene permiso (si no -> 403 Forbidden)
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Acceso prohibido: se requiere rol de administrador" });
    }
    next();
  };
};

