/*
================================================================================
🛍️ CARRITO DESLIZABLE (FRONT): components/CartDrawer.tsx (Mi Bolsa)
--------------------------------------------------------------------------------
📝 Tu nota: Panel lateral que se desliza desde la derecha al pulsar el icono de
            la bolsa en `Navbar.tsx`.

⬅️ VIENE DE:  `features/books/BooksPage.tsx`
⚙️ QUÉ HACE:  1. Muestra los libros reales añadidos con controles `−` / `+` y subtotal.
              2. Si la bolsa está vacía, muestra un estado vacío con botón a explorar.
              3. Al pulsar "Finalizar compra", llama a `onCheckout` (si no hay sesión,
                 `BooksPage` redirige al Login).

🗺️ MAPA DEL FLUJO (TIENDA):
   [Navbar.tsx] ➔ [BooksPage.tsx] ➔ ⭐[CartDrawer.tsx] ➔ (Checkout / Login)
================================================================================
*/

import { Icon } from "../../../shared/ui/Icon";
import { getBookStyle } from "./BookCover";
import type { Book } from "../../../shared/types";

export interface CartItem extends Book {
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  totalCount: number;
  onClose: () => void;
  onAdd: (id: number) => void;
  onRemove: (id: number) => void;
  onCheckout: () => void;
}

const BOOK_PRICE = 19.95;

export function CartDrawer({
  open,
  items,
  totalCount,
  onClose,
  onAdd,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const subtotal = totalCount * BOOK_PRICE;

  return (
    <>
      {/* Fondo oscuro semitransparente detrás del panel */}
      <div
        className={`fixed inset-0 z-50 bg-[#0b211c]/60 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel lateral deslizable */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-[480px] flex-col bg-[#f7f1e6] text-[#173a32] shadow-[-25px_0_60px_rgba(10,31,26,.22)] transition-transform duration-500 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Tu bolsa de compra"
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between border-b border-[#173a32]/15 px-6 py-6 sm:px-8">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#a6533e]">
              Tu selección
            </p>
            <h2 className="mt-1 font-display text-4xl">
              Mi bolsa <span className="text-xl text-[#173a32]/45">({totalCount})</span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#173a32]/20 transition hover:bg-[#173a32] hover:text-white"
            aria-label="Cerrar carrito"
          >
            <Icon name="x" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-[#ede4d4]">
              <Icon name="bag" size={30} />
            </div>
            <h3 className="mt-7 font-display text-4xl">Tu bolsa está vacía</h3>
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#173a32]/55">
              Todavía hay muchas historias esperando a que las descubras.
            </p>
            <button
              onClick={onClose}
              className="mt-8 flex items-center gap-3 bg-[#173a32] px-6 py-4 text-[10px] font-bold uppercase tracking-[.14em] text-white"
            >
              Explorar libros <Icon name="arrow" size={17} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 sm:px-8">
              {items.map((book) => {
                const style = getBookStyle(book.id);
                return (
                  <article
                    key={book.id}
                    className="grid grid-cols-[86px_1fr] gap-5 border-b border-[#173a32]/12 py-6"
                  >
                    <div
                      className="relative aspect-[3/4.35] overflow-hidden rounded-r-sm border-l-[4px] border-black/15 shadow-md"
                      style={{ backgroundColor: style.color, color: style.accent }}
                    >
                      <div className="absolute inset-2 border border-current/40" />
                      <p className="absolute left-2 right-2 top-5 text-center font-display text-[13px] leading-[.9]">
                        {book.name}
                      </p>
                      <span className="absolute bottom-3 left-0 right-0 text-center text-[5px] uppercase tracking-wider">
                        {book.author}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col justify-between py-1">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#a6533e]">
                          {book.year ? `Año ${book.year}` : "Edición"}
                        </p>
                        <h3 className="mt-1 font-display text-2xl leading-tight">{book.name}</h3>
                        <p className="mt-1 text-xs text-[#173a32]/50">{book.author}</p>
                      </div>

                      <div className="mt-4 flex items-end justify-between">
                        <div className="flex items-center border border-[#173a32]/20">
                          <button
                            onClick={() => onRemove(book.id)}
                            className="grid h-8 w-8 place-items-center text-lg"
                            aria-label={`Quitar una unidad de ${book.name}`}
                          >
                            −
                          </button>
                          <span className="grid h-8 min-w-8 place-items-center border-x border-[#173a32]/20 text-xs font-semibold">
                            {book.quantity}
                          </span>
                          <button
                            onClick={() => onAdd(book.id)}
                            className="grid h-8 w-8 place-items-center text-lg"
                            aria-label={`Añadir una unidad de ${book.name}`}
                          >
                            +
                          </button>
                        </div>
                        <p className="text-sm font-bold">
                          {(BOOK_PRICE * book.quantity).toFixed(2).replace(".", ",")} €
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="border-t border-[#173a32]/15 bg-[#efe6d6] px-6 py-6 sm:px-8">
              <div className="mb-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.12em] text-[#173a32]/60">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#173a32] text-white">
                  ✓
                </span>
                Envío gratis a partir de 35 €
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#173a32]/50">
                    Subtotal
                  </p>
                  <p className="mt-1 text-xs text-[#173a32]/45">Impuestos incluidos</p>
                </div>
                <p className="font-display text-4xl">
                  {subtotal.toFixed(2).replace(".", ",")} €
                </p>
              </div>
              <button
                onClick={onCheckout}
                className="group mt-6 flex w-full items-center justify-between bg-[#173a32] px-6 py-4 text-[11px] font-bold uppercase tracking-[.14em] text-white transition hover:bg-[#245146]"
              >
                Finalizar compra
                <span className="transition-transform group-hover:translate-x-1">
                  <Icon name="arrow" />
                </span>
              </button>
              <button
                onClick={onClose}
                className="mt-4 w-full text-center text-[10px] font-bold uppercase tracking-[.12em] underline underline-offset-4"
              >
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}