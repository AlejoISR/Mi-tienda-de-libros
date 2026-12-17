
/*
================================================================================
🖼️ PORTADA PRINCIPAL (FRONT): components/HeroSection.tsx (Hero Editorial)
--------------------------------------------------------------------------------
📝 Tu nota: Sección de bienvenida de la tienda con la fotografía `bookstore-hero.png`,
            degradado verde bosque y botones hacia el catálogo (`#seleccion`).

⬅️ VIENE DE:  `features/books/BooksPage.tsx`
⚙️ QUÉ HACE:  Renderiza el bloque hero superior (`id="novedades"`).

🗺️ MAPA DEL FLUJO (TIENDA):
   [App.tsx] ➔ [BooksPage.tsx] ➔ ⭐[HeroSection.tsx]
================================================================================
*/

import heroImage from "../../../assets/bookstore-hero.png";
import { Icon } from "../../../shared/ui/Icon";

export function HeroSection() {
  return (
    <section
      id="novedades"
      className="relative min-h-[620px] overflow-hidden bg-[#173a32] text-[#f8f1e4]"
    >
      <img
        src={heroImage}
        alt="Libros abiertos bajo una cálida luz de lectura"
        className="absolute inset-0 h-full w-full object-cover object-[65%_center]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(17,48,41,.98)_0%,rgba(17,48,41,.87)_38%,rgba(17,48,41,.18)_76%,rgba(17,48,41,.08)_100%)]" />

      <div className="relative mx-auto flex min-h-[620px] max-w-[1320px] items-center px-6 py-20 sm:px-10">
        <div className="max-w-[610px]">
          <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#dbc79c]">
            <span className="h-px w-9 bg-[#dbc79c]" />
            Historias que dejan huella
          </p>
          <h1 className="font-display text-[clamp(3.8rem,8vw,7.7rem)] leading-[.82] tracking-[-.055em]">
            Encuentra tu
            <span className="block italic text-[#dcc79a]">próxima historia.</span>
          </h1>
          <p className="mt-8 max-w-lg text-base leading-7 text-[#f7f0e4]/72">
            Una selección cuidada de libros para lectores curiosos. Nuevas voces,
            clásicos imprescindibles y esas joyas que merecen ser descubiertas.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#seleccion"
              className="group flex items-center gap-4 bg-[#d9c69e] px-6 py-4 text-xs font-bold uppercase tracking-[.12em] text-[#173a32] transition hover:bg-[#f1dfba]"
            >
              Explorar libros
              <span className="transition-transform group-hover:translate-x-1">
                <Icon name="arrow" size={18} />
              </span>
            </a>
            <a
              href="#nosotros"
              className="border border-white/35 px-6 py-4 text-xs font-bold uppercase tracking-[.12em] transition hover:bg-white/10"
            >
              Nuestra historia
            </a>
          </div>
        </div>
      </div>

      <p className="absolute bottom-8 right-8 hidden rotate-90 origin-right text-[9px] uppercase tracking-[.25em] text-white/45 sm:block">
        Lee · Imagina · Descubre
      </p>
    </section>
  );
}