/*
================================================================================
🔐 SERVICIO DE AUTH (FRONT): features/auth/auth.service.ts
--------------------------------------------------------------------------------
📝 Tu nota: Encapsula las llamadas de autenticación (`login`, `loginWithGoogle`,
            `register`, `logout` y recuperar la sesión guardada al recargar la página).

⬅️ VIENE DE:  `features/auth/AuthPage.tsx` y `App.tsx`
⚙️ QUÉ HACE:  - `login`: envía credenciales a `POST /auth/login`, guarda Access Token + user
                (el Refresh Token queda guardado en cookie `httpOnly` por el navegador).
              - `loginWithGoogle`: envía el `credential` de Google a `POST /auth/google` y
                guarda la sesión exactamente igual que `login`.
              - `register`: crea cuenta nueva (`role: 'user'`) en `POST /auth/register`.
              - `logout`: llama a `POST /auth/logout` (borra cookie `httpOnly`) y limpia `localStorage`.
              - `getSavedUser`: recupera el usuario si ya había sesión abierta.
➡️ VA HACIA:  `shared/api/request.ts` ➔ `back-libro-api` (`/auth/login`, `/auth/google`, `/auth/register`, `/auth/logout`).

🗺️ MAPA DEL FLUJO (FRONT - AUTH):
   [AuthPage.tsx] ➔ ⭐[auth.service.ts] ➔ [shared/api/request.ts] ➔ (back-libro-api)
================================================================================
*/

import {
  apiRequest,
  clearStoredSession,
  getStoredToken,
  getStoredUserRaw,
  setStoredSession,
} from "../../shared/api/request";
import type { LoginResponse, User } from "../../shared/types";

// Inicia sesión: pide token + user al back y los guarda en localStorage

export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  const data = await apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  
  // Guardamos el JWT y el usuario (convertido a texto) para sobrevivir a F5
  setStoredSession(data.token, JSON.stringify(data.user));
  return data;
};

// Inicia sesión con Google: manda el credential al back y guarda los 2 JWT igual que login
export const loginWithGoogle = async (credential: string): Promise<LoginResponse> => {
  const data = await apiRequest<LoginResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ credential }),
  });

  setStoredSession(data.token, JSON.stringify(data.user));
  return data;
};


// Crea una cuenta nueva (el back siempre le asigna role: "user")

export const register = async (
    email:string,
    password:string
):Promise <User> =>{
    return apiRequest<User>("/auth/register",{
        method: "POST",
        body: JSON.stringify({email,password}),
    });
};

// Cierra sesión: avisa al backend para borrar la cookie httpOnly y limpia localStorage
export const logout = async (): Promise<void> => {
  await fetch("/auth/logout", {
    method: "POST",
    credentials: "include", // Envía la cookie para que el servidor pueda borrarla
  }).catch(() => {});
  clearStoredSession();
};

// Recupera el usuario guardado en localStorage al recargar la página (F5)
export const getSavedUser = (): User | null => {
  const token = getStoredToken();
  const rawUser = getStoredUserRaw();

  if (!token || !rawUser) return null;

  try {
    // Convierte el texto guardado de vuelta a objeto User
    return JSON.parse(rawUser) as User;
  } catch {
    // Si alguien manipuló localStorage y rompió el JSON, limpiamos sesión
    clearStoredSession();
    return null;
  }
};