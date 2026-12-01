/*
================================================================================
📍 PASO 4 DE 6 (MÓDULO AUTH): auth.controller.ts (El Camarero de Registro y Login)
--------------------------------------------------------------------------------
📝 Tu nota: Recibe `req.body` (email, password), valida que vengan los campos,
            llama a `auth.service.ts` y traduce el resultado a códigos HTTP.

⬅️ VIENE DE:  Paso 3 -> `src/modules/auth/auth.routes.ts`
⚙️ QUÉ HACE:  - `register`: devuelve `201` (creado), `400` (datos mal) o `409` (email duplicado).
              - `login`: devuelve `200` + `{ token, user }`, `400` (datos mal) o `401` (credenciales mal).
➡️ VA HACIA:  Paso 5 -> `src/modules/auth/auth.service.ts` (o `errorHandler` si falla algo inesperado).

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ [3. auth.routes] ➔ ⭐[4. auth.controller] ➔ [5. auth.service] ➔ [6. auth.repository]
================================================================================
*/

import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service.js";

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email y contraseña obligatorios" });
    }
        if (password.length < 6) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
    }

    const user = await authService.register({ email, password });
    res.status(201).json(user);
  } catch (error) {
    if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
      return res.status(409).json({ error: "Ese email ya está registrado" });
    }
    next(error);
  }
};


export const login= async (req: Request, res: Response, next: NextFunction) => {
    try{
        const {email,password} = req.body;
    
        if(!email || !password || typeof email !== "string" || typeof password !== "string"){
            return res.status(400).json({ error: "Email y contraseña obligatorios" });
        }
        const result = await authService.login({email, password});
        res.status(200).json(result);
    }catch (error){
        if(error instanceof Error && error.message === "INVALID_CREDENTIALS"){
            return res.status(401).json({error: "Email o contraseña incorrectos"});
        }
        next(error);
    }
}
