/*
================================================================================
🛡️ PASO 4 DE 7 (GUARDIA DE SEGURIDAD): auth.middleware.ts (El Portero del JWT)
--------------------------------------------------------------------------------
📝 Tu nota: Se coloca delante de cualquier ruta protegida (como `/books`).
            Nadie pasa al controlador si no trae un JWT válido y sin caducar.

⬅️ VIENE DE:  Paso 3 -> `book.routes.ts` (o cualquier ruta protegida).
⚙️ QUÉ HACE:  1. Lee la cabecera `Authorization: Bearer <token>`.
              2. Si falta o no empieza por `Bearer `, corta el paso con `401`.
              3. Verifica firma y caducidad con `jwt.verify(token, JWT_SECRET)`.
              4. Si expiró o es falso -> `401`. Si es válido -> guarda `req.user` y llama `next()`.
➡️ VA HACIA:  Siguiente middleware (`validateBookId` / `validateCreateBook`) o al controlador.

🗺️ MAPA DEL FLUJO (RUTAS PROTEGIDAS):
   [1. server] ➔ [2. app] ➔ [3. book.routes] ➔ ⭐[4. auth.middleware] ➔ [4.5 validation] ➔ [5. controller] ➔ [6. service] ➔ [7. repository]
================================================================================
*/

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../common/config/env.js";
import { JwtPayload } from "./auth.types.js";

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export const authMiddleware =(req: AuthRequest, res: Response, next: NextFunction) => {

/// 1. Leer la cabecera: Authorization

const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Acceso denegado: falta el token de sesión" });
    }
    const token = authHeader.split(" ")[1];

    try {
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

