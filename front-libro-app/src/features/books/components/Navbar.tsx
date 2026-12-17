/*
================================================================================
🧭 BARRA SUPERIOR (FRONT): components/Navbar.tsx (Menú, Buscador, Cuenta y Bolsa)
--------------------------------------------------------------------------------
📝 Tu nota: Barra fija (`sticky`) de "La Buena Página". Adapta sus botones según
            si hay usuario logueado (`user !== null`) o visitante (`user === null`).

⬅️ VIENE DE:  `features/books/BooksPage.tsx`
⚙️ QUÉ HACE:  1. Muestra logo y navegación (`Novedades`, `Libros`, `Categorías`, `Nosotros`).
              2. Buscador desplegable en vivo (`query` / `onQueryChange`).
              3. Si hay `user`: muestra email, insignia `Admin` (si aplica) y botón `Logout`.
              4. Si NO hay `user`: muestra icono de usuario para abrir el Login (`onOpenLogin`).
              5. Botón de la bolsa con contador (`cartCount`) que abre `CartDrawer`.

🗺️ MAPA DEL FLUJO (TIENDA):
   [App.tsx] ➔ [BooksPage.tsx] ➔ ⭐[Navbar.tsx] ➔ (búsqueda / login / logout / abrir bolsa)
================================================================================
*/

import { useState } from "react";
import { Icon } from "../../../shared/ui/Icon";
import type { User } from "../../../shared/types";

interface NavbarProps {
  user: User | null;
  query: string;
  onQueryChange: (value: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export function Navbar({
  user,
  query,
  onQueryChange,
  cartCount,
  onOpenCart,
  onOpenLogin,
  onLogout,
}: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="bg-[#d9c69e] px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[#173a32]">
        Envío gratis en pedidos superiores a 35 €
      </div>

      <header className="sticky top-0 z-40 border-b border-[#173a32]/10 bg-[#f7f1e6]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
          <button
            className="lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Abrir menú"
          >
            <Icon name={menuOpen ? "x" : "menu"} />
          </button>

          <a href="#" className="flex items-center gap-3 text-[#173a32]">
            <Icon name="book" size={27} />
            <span className="font-display text-2xl font-semibold tracking-tight sm:text-[29px]">
              La Buena Página
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#263d36] lg:flex">
            <a className="nav-link" href="#novedades">Novedades</a>
            <a className="nav-link" href="#seleccion">Libros</a>
            <a className="nav-link" href="#categorias">Categorías</a>
            <a className="nav-link" href="#nosotros">Nosotros</a>
          </nav>

          <div className="flex items-center gap-4 text-[#173a32] sm:gap-5">
            <button onClick={() => setSearchOpen(!searchOpen)} aria-label="Buscar">
              <Icon name="search" />
            </button>

            {user ? (
              <>
                <div className="hidden items-center gap-2 text-xs sm:flex">
                  <span className="text-[#173a32]/70">{user.email}</span>
                  {user.role === "admin" && (
                    <span className="rounded bg-[#173a32] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#f7f1e6]">
                      Admin
                    </span>
                  )}
                </div>

                <button
                  onClick={onLogout}
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                  className="transition hover:text-[#a6533e]"
                >
                  <Icon name="logout" size={19} />
                </button>
              </>
            ) : (
              <button
                onClick={onOpenLogin}
                title="Iniciar sesión"
                aria-label="Iniciar sesión"
                className="transition hover:text-[#a6533e]"
              >
                <Icon name="user" />
              </button>
            )}

            <button
              className="relative"
              onClick={onOpenCart}
              aria-label={`Bolsa con ${cartCount} libros`}
            >
              <Icon name="bag" />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-[#b65f46] px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-[#173a32]/10 px-5 py-4">
            <div className="mx-auto flex max-w-2xl items-center gap-3 border-b border-[#173a32] pb-2">
              <Icon name="search" size={18} />
              <input
                autoFocus
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Busca por título o autor..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#173a32]/45"
              />
            </div>
          </div>
        )}

        {menuOpen && (
          <nav className="grid gap-4 border-t border-[#173a32]/10 px-6 py-5 text-sm font-semibold lg:hidden">
            <a href="#novedades" onClick={() => setMenuOpen(false)}>Novedades</a>
            <a href="#seleccion" onClick={() => setMenuOpen(false)}>Libros</a>
            <a href="#categorias" onClick={() => setMenuOpen(false)}>Categorías</a>
            <a href="#nosotros" onClick={() => setMenuOpen(false)}>Nosotros</a>
          </nav>
        )}
      </header>
    </>
  );
}
