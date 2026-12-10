import { useEffect, useState } from "react";
import { AuthPage } from "./features/auth/AuthPage";
import { BooksPage } from "./features/books/BooksPage";
import * as authService from "./features/auth/auth.service";
import type { User } from "./shared/types";

function App() {
  // Al arrancar la app, comprobamos si ya había sesión guardada en localStorage
  const [user, setUser] = useState<User | null>(() => authService.getSavedUser());

  // Escuchamos si request.ts nos avisa de que la sesión murió definitivamente (401 tras refresh)
  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // Cierra sesión en el back (borra la cookie) y en el front (localStorage + estado)
  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <>
      <div className="brand-corner">
        <img src="/logo.svg" alt="Librería Alejandro" className="brand-logo" />
        <span>Librería Alejandro</span>
      </div>

      {!user ? (
        <AuthPage onLoginSuccess={(loggedUser) => setUser(loggedUser)} />
      ) : (
        <BooksPage user={user} onLogout={handleLogout} />
      )}
    </>
  );
}

export default App;

