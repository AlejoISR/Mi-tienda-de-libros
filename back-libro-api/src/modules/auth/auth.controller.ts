/*
================================================================================
📍 PASO 4 DE 5 (MÓDULO AUTH): auth.controller.ts (Registro, Login, bcryptjs + JWT)
--------------------------------------------------------------------------------
📝 Tu nota: Recibe `req.body`, valida los campos, hashea la contraseña con
            `bcryptjs`, firma los 2 JWT (Access Token corto + Refresh Token largo
            en cookie `httpOnly`) y gestiona `refresh`, `logout` y el login con Google.
            Da igual cómo entre el usuario: SIEMPRE recibe los mismos 2 JWT.

⬅️ VIENE DE:  Paso 3 -> `src/modules/auth/auth.routes.ts`
⚙️ QUÉ HACE:  - `register`: comprueba duplicados, hashea con `bcryptjs` y crea usuario (`role: 'user'`).
              - `login`: compara hash, devuelve Access Token (15m) en JSON y Refresh Token (7d) en cookie `httpOnly`.
              - `refresh`: valida la cookie `httpOnly`, consulta la BD por `userId` y emite un nuevo Access Token.
              - `logout`: borra la cookie `httpOnly` del Refresh Token.
              - `googleLogin`: verifica el `credential` con `google.service.ts`, crea o
                vincula el usuario en `users` y emite los mismos 2 JWT.
➡️ VA HACIA:  Paso 5 -> `auth.repository.ts` (SQL) y `google.service.ts` (Google).

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ [3. auth.routes] ➔ ⭐[4. auth.controller] ➔ [5. auth.repository]
================================================================================
*/

import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../common/config/env.js";
import * as authRepository from "./auth.repository.js";
import { verifyGoogleToken } from "./google.service.js";
import { JwtPayload, RefreshTokenPayload } from "./auth.types.js";


const SALT_ROUNDS = 10;

// Configuración de la cookie segura donde vive el Refresh Token (7 días)
const REFRESH_COOKIE_NAME = "refreshToken";
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,                  // JavaScript del navegador NO puede leerla (protección XSS)
  sameSite: "lax" as const,        // Protege contra ataques CSRF básicos
  secure: false,                   // En local usamos HTTP; en producción con HTTPS sería true
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en milisegundos
};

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
    // Si no existe, o es un usuario solo de Google (password_hash = NULL), mismo 401 genérico
    if (!user || !user.password_hash) {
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

    // Firma el JWT largo (Refresh Token) con su propia clave secreta y solo el userId
    const refreshPayload: RefreshTokenPayload = {
      userId: user.id,
    };

    const refreshToken = jwt.sign(refreshPayload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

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

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Leemos el Refresh Token que llegó escondido en la cookie httpOnly
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!refreshToken) {
      return res.status(401).json({ error: "No hay token de refresco" });
    }

    // 2. Verificamos firma y caducidad con la clave del REFRESH (distinta a la del access)
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;

    // 3. Consultamos PostgreSQL para comprobar que el usuario sigue activo y leer su rol actual
    const user = await authRepository.findUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "Usuario no encontrado" });
    }

    // 4. Emitimos un nuevo Access Token (15m) con los datos frescos de la BD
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
    // Si el Refresh Token caducó (7 días) o fue manipulado, borramos la cookie y devolvemos 401
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      res.clearCookie(REFRESH_COOKIE_NAME, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
      });
      return res.status(401).json({ error: "Refresh token inválido o expirado" });
    }
    next(error);
  }
};

// Cierra sesión borrando la cookie httpOnly del navegador
export const logout = (_req: Request, res: Response) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
  });
  res.status(200).json({ message: "Sesión cerrada correctamente" });
};

// Login con Google: recibe el ID Token (`credential`) que Google dio al frontend
export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { credential } = req.body;

    if (!credential || typeof credential !== "string") {
      return res.status(400).json({ error: "Falta el token de Google (credential)" });
    }

    // 1. Verificamos el token con Google y sacamos { googleId, email }
    const { googleId, email } = await verifyGoogleToken(credential);

    // 2. Buscamos si el usuario ya existe en PostgreSQL; si no, lo creamos
    let user = await authRepository.findUserByEmail(email);

    if (!user) {
      // Caso A: no existía -> lo creamos sin contraseña (password_hash = NULL)
      user = await authRepository.createGoogleUser(email, googleId);
    } else if (!user.google_id) {
      // Caso B: ya tenía cuenta con contraseña -> le vinculamos su google_id
      user = await authRepository.linkGoogleId(user.id, googleId);
    }
    // Caso C: ya estaba vinculado -> no cambiamos nada

    // 3. Emitimos TUS MISMOS 2 JWT (Access 15m en JSON + Refresh 7d en cookie httpOnly)
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });

    const refreshPayload: RefreshTokenPayload = {
      userId: user.id,
    };

    const refreshToken = jwt.sign(refreshPayload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
    });

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

    res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("[Error] googleLogin:", error);
    // Token falso, caducado, de otra app o email sin verificar -> 401
    return res.status(401).json({ error: "No se pudo verificar el inicio de sesión con Google" });
  }
};