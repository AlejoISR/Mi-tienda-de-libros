/*
================================================================================
🖥️ PANTALLA DE AUTH (FRONT): features/auth/AuthPage.tsx (Login y Registro)
--------------------------------------------------------------------------------
📝 Tu nota: Formulario visual para iniciar sesión o crear una cuenta nueva, y
            botón "Continuar con Google". Muestra errores reales del backend
            (401, 409, 429) y avisa a App cuando el login tiene éxito.

⬅️ VIENE DE:  `App.tsx` (cuando no hay sesión activa).
⚙️ QUÉ HACE:  1. Alterna entre modo "login" y modo "register".
              2. Captura email y password con `useState`.
              3. Llama a `authService.login` o `authService.register`.
              4. Pinta `<GoogleLogin>`: Google abre su ventana y devuelve un
                 `credential`, que `handleGoogleSuccess` manda a `authService.loginWithGoogle`.
➡️ VA HACIA:  `features/auth/auth.service.ts` ➔ `shared/api/request.ts`.

🗺️ MAPA DEL FLUJO (FRONT - AUTH):
   ⭐[AuthPage.tsx] ➔ [auth.service.ts] ➔ [shared/api/request.ts] ➔ (back-libro-api)
================================================================================
*/

import { useState, type FormEvent } from "react";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import * as authService from "./auth.service";
import type { User } from "../../shared/types";

interface AuthPageProps {
  // Función que App.tsx nos pasa para avisarle cuando el login funciona
  onLoginSuccess: (user: User) => void;
  onBack?: () => void;
}

export function AuthPage({ onLoginSuccess, onBack }: AuthPageProps) {
  // Estados de la pantalla (al cambiar cualquiera, React repinta solo)
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    // Evita que el navegador recargue la página al enviar el formulario
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const data = await authService.login(email, password);
        // Avisamos a App.tsx con el usuario logueado (id, email, role)
        onLoginSuccess(data.user);
      } else {
        await authService.register(email, password);
        setSuccess("Cuenta creada correctamente. Ahora inicia sesión.");
        setMode("login");
        setPassword("");
      }
    } catch (err) {
      // Pintamos el mensaje exacto que devolvió back-libro-api
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  };

// Se ejecuta cuando el usuario elige su cuenta en la ventana de Google
const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
  // `credential` es el ID Token firmado por Google; sin él no podemos continuar
  if (!credentialResponse.credential) {
    setError("Google no devolvió ningún token");
    return;
  }

  setError(null);
  setLoading(true);
  try {
    // El backend lo verifica con Google y nos devuelve los mismos 2 JWT que el login normal
    const data = await authService.loginWithGoogle(credentialResponse.credential);
    onLoginSuccess(data.user);
  } catch (err) {
    setError(err instanceof Error ? err.message : "Error al iniciar sesión con Google");
  } finally {
    setLoading(false);
  }
};



  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#173a32]/70 underline underline-offset-4 hover:text-[#173a32]"
          >
            ← Volver a la tienda
          </button>
        )}
        <h1>La Buena Página</h1>
        <p className="subtitle">
          {mode === "login"
            ? "Inicia sesión para gestionar tus libros"
            : "Crea una cuenta nueva (rol usuario)"}
        </p>

        {/* Pestañas para cambiar entre Login y Registro */}
        <div className="tabs">
          <button
            type="button"
            className={mode === "login" ? "tab active" : "tab"}
            onClick={() => {
              setMode("login");
              setError(null);
              setSuccess(null);
            }}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            className={mode === "register" ? "tab active" : "tab"}
            onClick={() => {
              setMode("register");
              setError(null);
              setSuccess(null);
            }}
          >
            Registrarse
          </button>
        </div>

        {/* Mensajes de error o éxito */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
            />
          </label>

          <label className="field">
            <span>Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              minLength={6}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? "Enviando..."
              : mode === "login"
                ? "Entrar"
                : "Crear cuenta"}
          </button>
        </form>

        <div className="divider">
          <span>o continúa con</span>
        </div>

        {/* Botón oficial de Google (abre su ventana y llama a handleGoogleSuccess) */}
        <div className="google-btn-wrapper">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError("Error al iniciar sesión con Google")}
          />
        </div>
      </div>
    </div>
  );
}