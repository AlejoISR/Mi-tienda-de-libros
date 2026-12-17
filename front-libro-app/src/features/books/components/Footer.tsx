/*
================================================================================
🏛️ PIE Y CATEGORÍAS (FRONT): components/Footer.tsx (Categorías + Footer)
--------------------------------------------------------------------------------
📝 Tu nota: Contiene las secciones estáticas inferiores de la tienda ("Lee según
            tu ánimo" y pie de página de "La Buena Página") para mantener
            `BooksPage.tsx` limpio y centrado en la lógica del catálogo.

⬅️ VIENE DE:  `features/books/BooksPage.tsx`

🗺️ MAPA DEL FLUJO (TIENDA):
   [App.tsx] ➔ [BooksPage.tsx] ➔ ⭐[Footer.tsx]
================================================================================
*/

import { Icon } from "../../../shared/ui/Icon";

const MOOD_CATEGORIES = [
  ["01", "Para viajar lejos", "Narrativa"],
  ["02", "Para entender el mundo", "Ensayo"],
  ["03", "Para leer despacio", "Poesía"],
  ["04", "Para los más pequeños", "Infantil"],
] as const;

export function Footer() {
  return (
    <>
      <section id="categorias" className="bg-[#ede4d4] px-5 py-20 text-[#173a32] sm:px-8">
        <div className="mx-auto max-w-[1320px]">
          <p className="text-center text-[10px] font-bold uppercase tracking-[.25em] text-[#a6533e]">
            Para cada momento
          </p>
          <h2 className="mt-3 text-center font-display text-5xl">Lee según tu ánimo</h2>
          <div className="mt-12 grid gap-px overflow-hidden border border-[#173a32]/15 bg-[#173a32]/15 sm:grid-cols-2 lg:grid-cols-4">
            {MOOD_CATEGORIES.map(([number, title, category]) => (
              <a
                key={number}
                href="#seleccion"
                className="group bg-[#ede4d4] p-8 transition hover:bg-[#173a32] hover:text-[#f7f1e6]"
              >
                <span className="text-[10px] opacity-55">{number}</span>
                <h3 className="mt-14 font-display text-3xl leading-none">{title}</h3>
                <p className="mt-4 flex items-center justify-between text-xs font-bold uppercase tracking-[.14em]">
                  {category}
                  <span className="transition-transform group-hover:translate-x-1">
                    <Icon name="arrow" />
                  </span>
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer id="nosotros" className="bg-[#122e28] px-5 py-16 text-[#f7f1e6] sm:px-8">
        <div className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Icon name="book" />
              <span className="font-display text-3xl">La Buena Página</span>
            </div>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/55">
              Libreros por vocación. Elegimos cada título pensando en la conversación que puede comenzar.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#d9c69e]">Visítanos</p>
            <p className="mt-5 text-sm leading-7 text-white/65">
              Calle de las Letras, 24<br />28004 Madrid
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#d9c69e]">
              La librería en tu correo
            </p>
            <div className="mt-5 flex border-b border-white/35 pb-2">
              <input
                className="w-full bg-transparent text-sm outline-none placeholder:text-white/35"
                placeholder="Tu correo electrónico"
              />
              <button aria-label="Suscribirme">
                <Icon name="arrow" />
              </button>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-14 flex max-w-[1320px] flex-col gap-3 border-t border-white/10 pt-6 text-[10px] uppercase tracking-[.12em] text-white/35 sm:flex-row sm:justify-between">
          <p>© 2026 La Buena Página</p>
          <p>Privacidad · Condiciones · Cookies</p>
        </div>
      </footer>
    </>
  );
}
