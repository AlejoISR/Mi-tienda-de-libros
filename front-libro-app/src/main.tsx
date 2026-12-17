/*
================================================================================
🚀 PUNTO DE ENTRADA (FRONT): main.tsx (Donde arranca React)
--------------------------------------------------------------------------------
📝 Tu nota: Es el primer archivo que ejecuta Vite. Monta `<App />` dentro del
            `<div id="root">` de `index.html` y lo envuelve con los "proveedores"
            que necesita toda la app.

⚙️ QUÉ HACE:  1. Carga los estilos globales (`index.css`).
              2. Envuelve la app con `<GoogleOAuthProvider>` usando
                 `VITE_GOOGLE_CLIENT_ID` del `.env`, para que el botón
                 `<GoogleLogin>` de `AuthPage.tsx` sepa a qué app pertenece.
              3. `StrictMode` ayuda a detectar errores en desarrollo.
➡️ VA HACIA:  `App.tsx` ➔ `BooksPage.tsx` (tienda) o `AuthPage.tsx` (login).

🗺️ MAPA DEL FLUJO (FRONT):
   [index.html] ➔ ⭐[main.tsx] ➔ [App.tsx] ➔ [BooksPage.tsx / AuthPage.tsx]
================================================================================
*/

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "./index.css";
import App from "./App.tsx";

// ID público de nuestra app en Google Cloud (en Vite solo llegan al navegador las variables VITE_*)
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Proveedor de Google: tiene que envolver a cualquier componente que use <GoogleLogin> */}
    <GoogleOAuthProvider clientId={googleClientId}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>
);
