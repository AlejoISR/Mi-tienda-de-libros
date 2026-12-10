/*
================================================================================
🌐 CAPA COMPARTIDA (FRONT): shared/api/request.ts (El Único Fetch con JWT)
--------------------------------------------------------------------------------
📝 Tu nota: Centraliza TODAS las llamadas HTTP hacia `back-libro-api`.
            Ningún componente llama a `fetch()` directamente; todos pasan por aquí.

⬅️ VIENE DE:  `features/auth/auth.service.ts` y `features/books/books.service.ts`
⚙️ QUÉ HACE:  1. Lee el Access Token (JWT corto) guardado en `localStorage` (si existe).
              2. Añade `Authorization: Bearer <token>` y `credentials: "include"` (cookie `httpOnly`).
              3. Si recibe `401` en una ruta protegida, llama a `POST /auth/refresh` en silencio
                 para renovar el JWT corto y repite la petición original sin echar al usuario.
              4. Solo si el Refresh Token también falló/caducó, limpia la sesión y vuelve al Login.
              5. Lanza un `Error` con el mensaje exacto del backend si algo falla.
➡️ VA HACIA:  El proxy de Vite (`/auth` y `/books`) ➔ `back-libro-api` (:3001).

🗺️ MAPA DEL FLUJO (FRONT):
   [Page.tsx] ➔ [service.ts] ➔ ⭐[shared/api/request.ts] ➔ (back-libro-api :3001)
================================================================================
*/

// Nombres de las "cajitas" donde el navegador guarda la sesión (sobrevive a F5)
const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

// Lee el JWT guardado (o null si no hay sesión)
export const getStoredToken = (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
};

// Guarda el JWT y los datos públicos del usuario (email, role) tras hacer login
export const setStoredSession = (token: string, userJson: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, userJson);
};

// Borra la sesión (al pulsar "Cerrar sesión" o si el token caduca)
export const clearStoredSession = (): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

// Lee los datos guardados del usuario en formato texto JSON
export const getStoredUserRaw = (): string | null => {
    return localStorage.getItem(USER_KEY);
};

// Intenta conseguir un nuevo Access Token (15m) usando la cookie httpOnly del Refresh Token
async function tryRefreshToken(): Promise<boolean> {
  const response = await fetch("/auth/refresh", {
    method: "POST",
    credentials: "include", // Envía automáticamente la cookie httpOnly
  });

  if (!response.ok) return false;

  const data = await response.json().catch(() => null);
  if (!data?.token || !data?.user) return false;

  // Guardamos el nuevo JWT corto y los datos frescos del usuario
  setStoredSession(data.token, JSON.stringify(data.user));
  return true;
}

// Función genérica (<T> = tipo de dato que devolverá el backend)
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  isRetry = false // Evita entrar en bucle infinito si el reintento también da 401
): Promise<T> {
  const token = getStoredToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Si el usuario tiene sesión, adjunta el JWT que pide authMiddleware en el back
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Envía la petición al proxy de Vite -> back-libro-api (:3001)
  const response = await fetch(path, {
    ...options,
    credentials: "include", // Necesario para guardar/enviar la cookie del Refresh Token
    headers: {
      ...headers,
      ...(options.headers as Record<string, string>),
    },
  });

  // Si el JWT corto caducó (401) en una ruta protegida, intentamos auto-renovar una vez
  if (response.status === 401 && token && !isRetry && !path.startsWith("/auth/")) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      // Repetimos la petición original ya con el nuevo JWT corto (sin que el usuario se entere)
      return apiRequest<T>(path, options, true);
    }
  }

  // Convierte la respuesta a JSON (sin romperse si viene vacía)
  const data = await response.json().catch(() => ({}));

  // Si el backend devolvió error (400, 401, 403, 409, 429, 500...)
  if (!response.ok) {
    // Si incluso tras intentar refrescar sigue en 401, cerramos sesión y volvemos al Login
    if (response.status === 401 && token) {
      clearStoredSession();
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    const message =
      typeof data.error === "string"
        ? data.error
        : `Error ${response.status} en la petición`;

    throw new Error(message);
  }

  return data as T;
}