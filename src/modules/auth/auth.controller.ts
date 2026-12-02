/*
================================================================================
📍 PASO 4 DE 5 (MÓDULO AUTH): auth.controller.ts (Registro, Login, bcryptjs + JWT)
--------------------------------------------------------------------------------
📝 Tu nota: Recibe `req.body` (email, password), valida los campos, hashea la
            contraseña con `bcryptjs`, firma el JWT con caducidad corta y
            responde los códigos HTTP (201, 200, 400, 401, 409).

⬅️ VIENE DE:  Paso 3 -> `src/modules/auth/auth.routes.ts`
⚙️ QUÉ HACE:  - `register`: comprueba duplicados, hashea con `bcryptjs` y crea usuario (`role: 'user'`).
              - `login`: compara hash con `bcryptjs` y firma JWT con `{ userId, email, role }`.
➡️ VA HACIA:  Paso 5 -> `src/modules/auth/auth.repository.ts` (SQL en PostgreSQL).

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ [3. auth.routes] ➔ ⭐[4. auth.controller] ➔ [5. auth.repository]
================================================================================
*/

import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../common/config/env.js";
import * as authRepository from "./auth.repository.js";
import { JwtPayload } from "./auth.types.js";

const SALT_ROUNDS = 10;

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email y contraseña obligatorios" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres" });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existingUser = await authRepository.findUserByEmail(cleanEmail);
    if (existingUser) {
      return res.status(409).json({ error: "Ese email ya está registrado" });
    }

    // Hasheo irreversible antes de guardar en PostgreSQL
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const newUser = await authRepository.createUser(cleanEmail, passwordHash);

    res.status(201).json({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email y contraseña obligatorios" });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await authRepository.findUserByEmail(cleanEmail);
    if (!user) {
      return res.status(401).json({ error: "Email o contraseña incorrectos" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Email o contraseña incorrectos" });
    }

    // Firma el JWT con expiración corta (configurada en .env)
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });

    res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
