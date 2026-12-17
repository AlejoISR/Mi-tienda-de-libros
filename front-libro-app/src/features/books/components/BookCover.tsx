
/*
================================================================================
📕 PORTADA DE LIBRO (FRONT): components/BookCover.tsx (Tapa Dura Generada)
--------------------------------------------------------------------------------
📝 Tu nota: Dibuja la portada de cada libro real de PostgreSQL (`name`, `author`,
            `year`) sin necesidad de guardar imágenes en BD.

⬅️ USADO POR: `BooksPage.tsx` (catálogo) y `CartDrawer.tsx` (`getBookStyle`).
⚙️ QUÉ HACE:  `getBookStyle(id)` asigna siempre el mismo color/acento según `id % 4`
              y `<BookCover />` renderiza la tapa dura con lomo y tipografía serif.

🗺️ MAPA DEL FLUJO (TIENDA):
   [BooksPage.tsx] ➔ ⭐[BookCover.tsx] (también usado en [CartDrawer.tsx])
================================================================================
*/

import type { Book } from "../../../shared/types";

const COVER_PALETTE = [
  { color: "#70806f", accent: "#e7d8b6", label: "EDICIÓN ESPECIAL" },
  { color: "#bd6b52", accent: "#f1dcbc", label: "CLÁSICO" },
  { color: "#243e37", accent: "#d3b66e", label: "SELECCIÓN" },
  { color: "#304c63", accent: "#c7aa70", label: "COLECCIÓN" },
];

// Asigna siempre el mismo color y precio estimado a cada libro según su id
export function getBookStyle(id: number) {
  return COVER_PALETTE[Math.abs(id) % COVER_PALETTE.length];
}

export function BookCover({ book }: { book: Book }) {
  const style = getBookStyle(book.id);

  return (
    <div
      className="book-cover relative mx-auto aspect-[3/4.35] w-[72%] overflow-hidden rounded-r-[3px] shadow-[12px_16px_22px_rgba(26,32,27,.22)] transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-1"
      style={{ backgroundColor: style.color, color: style.accent }}
    >
      <div className="absolute inset-y-0 left-0 w-[7px] border-r border-white/20 bg-black/20" />
      <div className="absolute inset-3 border border-current/45" />

      <div className="absolute left-6 right-4 top-8 text-center">
        <p className="text-[8px] font-semibold tracking-[0.26em] opacity-80">
          {book.year ? `AÑO ${book.year}` : style.label}
        </p>
        <div className="mx-auto my-4 h-px w-8 bg-current/70" />
        <h3 className="font-display text-[clamp(1rem,2vw,1.5rem)] leading-[.95]">
          {book.name}
        </h3>
      </div>

      <div className="absolute bottom-7 left-0 right-0 px-5 text-center">
        <div className="mx-auto mb-3 h-10 w-10 rounded-full border border-current/60">
          <span className="block pt-1 font-display text-2xl">✦</span>
        </div>
        <p className="text-[8px] uppercase tracking-[0.16em]">{book.author}</p>
      </div>
    </div>
  );
}