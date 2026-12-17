/*
================================================================================
🛡️ RED DE SEGURIDAD GLOBAL: error.middleware.ts (Manejador de Errores 500)
--------------------------------------------------------------------------------
📝 Tu nota: Captura cualquier error inesperado que ocurra en las rutas o en la
            base de datos para que el servidor no se caiga y responda un 500 limpio.

⬅️ VIENE DE:  `src/app.ts` (registrado al final de todas las rutas).
⚙️ QUÉ HACE:  Registra el error en la consola del servidor y devuelve un JSON
              genérico con código HTTP 500 al cliente.

🗺️ MAPA DEL FLUJO (ERRORES):
   [Cualquier ruta / controller con next(error)] ➔ [app.ts] ➔ ⭐[error.middleware.ts] ➔ (HTTP 500)
================================================================================
*/

import { Request, Response, NextFunction } from "express";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("[Error]", err.message);

  res.status(500).json({
    error: "Error interno del servidor, en breve lo solucionaremos, gracias por su paciencia.",
  });
};
