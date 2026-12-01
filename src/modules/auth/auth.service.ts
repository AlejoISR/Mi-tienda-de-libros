/*
================================================================================
📍 PASO 5 DE 6 (MÓDULO AUTH): auth.service.ts (El Cocinero: bcryptjs + JWT)
--------------------------------------------------------------------------------
📝 Tu nota: Contiene toda la lógica de seguridad de usuarios y sesiones.

⬅️ VIENE DE:  Paso 4 -> `src/modules/auth/auth.controller.ts`
⚙️ QUÉ HACE:  - `register()`: limpia el email, comprueba duplicados, hashea la
                contraseña con `bcryptjs` (salt 10) y devuelve solo datos públicos.
              - `login()`: busca el usuario, compara el hash con `bcryptjs` y
                firma un token JWT con caducidad corta (`env.JWT_EXPIRES_IN`).
➡️ VA HACIA:  Paso 6 -> `src/modules/auth/auth.repository.ts` (SQL en PostgreSQL).

🗺️ MAPA DEL FLUJO (AUTH):
   [1. server] ➔ [2. app] ➔ [3. auth.routes] ➔ [4. auth.controller] ➔ ⭐[5. auth.service] ➔ [6. auth.repository]
================================================================================
*/

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../common/config/env.js";
import * as authRepository from "./auth.repository.js";
import { AuthCredentials, JwtPayload, PublicUser } from "./auth.types.js";

const SALT_ROUNDS = 10;

export const register = async (credentials: AuthCredentials): Promise<PublicUser> => {
  const cleanEmail = credentials.email.trim().toLowerCase();


 //// 1. Aqui estamos comprobando QUE EXISTE el EMAIL
    const existingUser = await authRepository.findUserByEmail(cleanEmail); 
    if(existingUser){
        throw new Error("EMAIL_ALREADY_EXISTS");
    }

    //// 2. Aqui estamos hashear la contraseña

    const passwordHash = await bcrypt.hash(credentials.password, SALT_ROUNDS);


///// 3. Se guardar en la BBDD se debuelve los datos publicos (no se devuelve ninguna contraseña)

    const newUser = await authRepository.createUser(cleanEmail,passwordHash);

    return{
        id: newUser.id, 
        email: newUser.email,
    };
};

export const login = async (
  credentials: AuthCredentials
): Promise<{ token: string; user: PublicUser }> => {
  const cleanEmail = credentials.email.trim().toLowerCase();

  // 1. Busca usuario por email
  const user = await authRepository.findUserByEmail(cleanEmail);
  if (!user) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // 2. Comparamos el hash con la BBDD
  const isPasswordValid = await bcrypt.compare(credentials.password, user.password_hash);
  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // 3. Firmar JWT con expiración corta (ej: 15m desde env.ts)
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
  };

  const token = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  };
};

