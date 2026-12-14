/*
================================================================================
🧭 COMPONENTE RAÍZ (FRONT): App.tsx (El Director de Tráfico de Pantallas)
--------------------------------------------------------------------------------
📝 Tu nota: Decide qué pantalla mostrar. Por defecto abre SIEMPRE la tienda
            (`BooksPage`) para que cualquiera vea el catálogo; solo cambia a
            `AuthPage` (Login) si el usuario pulsa Iniciar sesión, Añadir libro
            sin cuenta o si la sesión caduca definitivamente (`auth:unauthorized`).

⬅️ VIENE DE:  `src/main.tsx` (envuelto en `<GoogleOAuthProvider>`).
⚙️ QUÉ HACE:  1. Recupera `user` desde `localStorage` al arrancar (`getSavedUser`).
              2. Escucha el evento global `auth:unauthorized` (disparado por `request.ts`).
              3. Gestiona `showLogin` y `handleLogout` (`POST /auth/logout` + limpia sesión).
➡️ VA HACIA:  `features/books/BooksPage.tsx` (tienda) o `features/auth/AuthPage.tsx` (login).

🗺️ MAPA DEL FLUJO (FRONT):
   [main.tsx] ➔ ⭐[App.tsx] ➔ [BooksPage.tsx] (por defecto) / [AuthPage.tsx] (si se pide login)
================================================================================
*/

import { useEffect, useState } from "react";
import { AuthPage } from "./features/auth/AuthPage";
import { BooksPage } from "./features/books/BooksPage";
import * as authService from "./features/auth/auth.service";
import type { User } from "./shared/types";

function App() {
  // Al arrancar la app, comprobamos si ya había sesión guardada en localStorage
  const [user, setUser] = useState<User | null>(() => authService.getSavedUser());
  // Controla si mostramos la pantalla de Login (solo cuando el usuario la pide)
  const [showLogin, setShowLogin] = useState(false);

  // Escuchamos si request.ts nos avisa de que la sesión murió definitivamente (401 tras refresh)
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setShowLogin(true);
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // Cierra sesión en el back (borra la cookie) y en el front (localStorage + estado)
  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
  };

  if (showLogin && !user) {
    return (
      <AuthPage
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          setShowLogin(false);
        }}
        onBack={() => setShowLogin(false)}
      />
    );
  }

  return (
    <BooksPage
      user={user}
      onLogout={handleLogout}
      onRequireLogin={() => setShowLogin(true)}
    />
  );
}

export default App;

