/*
================================================================================
🔵 SERVICIO DE GOOGLE (BACK): google.service.ts (El Verificador de Google)
--------------------------------------------------------------------------------
📝 Tu nota: Único archivo que habla con Google. No sabe nada de Express
            (sin req/res) ni de SQL: solo recibe el `credential` (ID Token) que
            Google entregó al frontend y comprueba que es auténtico.

⬅️ VIENE DE:  `auth.controller.ts` -> `googleLogin` (ruta `POST /auth/google`).
⚙️ QUÉ HACE:  1. Verifica con `google-auth-library` la FIRMA, la CADUCIDAD y que
                 el `audience` sea NUESTRO `GOOGLE_CLIENT_ID` (no otra web).
              2. Exige que existan `email` y `sub` (ID único de Google).
              3. Exige `email_verified` (Google confirmó que el email es suyo).
              4. Devuelve `{ googleId, email }` limpio al controlador.
➡️ VA HACIA:  Devuelve los datos a `googleLogin`, que busca/crea el usuario en
              `auth.repository.ts` y emite los 2 JWT.

🗺️ MAPA DEL FLUJO (GOOGLE):
   [AuthPage] ➔ [auth.routes] ➔ [auth.controller.googleLogin] ➔ ⭐[google.service] ➔ [auth.repository]
================================================================================
*/

import { OAuth2Client } from "google-auth-library";
import { env } from "../../common/config/env.js";

// Cliente oficial de Google configurado con el ID de nuestra app (Google Cloud Console)
const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

// Datos mínimos que necesitamos de Google para identificar al usuario
export interface GoogleUserInfo {
    googleId: string; // `sub` de Google: ID único y permanente de esa cuenta
    email: string;
}

// Verifica el ID Token (`credential`) que manda el frontend y devuelve { googleId, email }
export const verifyGoogleToken = async (idToken: string): Promise<GoogleUserInfo> => {
    // 1. Google comprueba firma + caducidad + que el token se emitió para NUESTRA app
    const ticket = await client.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID
    });

    // 2. Sacamos los datos del usuario que vienen dentro del token
    const payload = ticket.getPayload();

    // 3. Sin email o sin ID de Google no podemos identificar a nadie
    if (!payload || !payload.email || !payload.sub) {
        throw new Error("Token de Google inválido");
    }

    // 4. Solo aceptamos emails que Google haya verificado como del propietario
    if (!payload.email_verified) {
        throw new Error("El email de Google no está verificado");
    }

    // 5. Devolvemos los datos normalizados (email en minúsculas, igual que en register/login)
    return {
        googleId: payload.sub,
        email: payload.email.trim().toLowerCase(),
    };
};
