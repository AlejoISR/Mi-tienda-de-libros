/*
================================================================================
🏪 PANTALLA PRINCIPAL (FRONT): features/books/BooksPage.tsx (La Buena Página)
--------------------------------------------------------------------------------
📝 Tu nota: Vista principal de la tienda. Carga los libros reales de PostgreSQL
            (`GET /books`, público) y protege las acciones de escritura/compra
            mandando al Login si `user === null`.

⬅️ VIENE DE:  `src/App.tsx` (recibe `user | null`, `onLogout` y `onRequireLogin`).
⚙️ QUÉ HACE:  1. Carga el catálogo real con `booksService.getBooks()` en `useEffect`.
              2. Filtra libros en vivo por título/autor (`query`).
              3. Gestiona carrito (`cart` + `CartDrawer`), favoritos y avisos (`toast`).
              4. Formulario "+ Añadir libro" (`POST /books`) si hay sesión; si no, abre Login.
              5. Muestra "Editar" (`PUT`) y "Borrar" (`DELETE`) SOLO si `user?.role === "admin"`.
➡️ VA HACIA:  `features/books/books.service.ts` ➔ `shared/api/request.ts` ➔ `back-libro-api`.

🗺️ MAPA DEL FLUJO (FRONT - TIENDA):
   [App.tsx] ➔ ⭐[BooksPage.tsx] ➔ [books.service.ts] ➔ [request.ts] ➔ (back-libro-api :3001)
================================================================================
*/

import { useEffect, useMemo, useState, type FormEvent } from "react";
import * as booksService from "./books.service";
import type { Book, User } from "../../shared/types";
import { Icon } from "../../shared/ui/Icon";
import { LoadingScreen } from "./components/LoadingScreen";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { BookCover } from "./components/BookCover";
import { BookForm } from "./components/BookForm";
import { CartDrawer } from "./components/CartDrawer";
import { Footer } from "./components/Footer";

interface BooksPageProps {
  user: User | null;
  onLogout: () => void;
  onRequireLogin: () => void;
}

export function BooksPage({ user, onLogout, onRequireLogin }: BooksPageProps) {
  // Intro de 2,6s (si quieres quitarla algún día, cambia true por false)
  const [showIntro, setShowIntro] = useState(true);

  // Datos reales de PostgreSQL
  const [books, setBooks] = useState<Book[]>([]);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Formulario de crear / editar libro
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");

  // Tienda: búsqueda, carrito, favoritos y aviso flotante (toast)
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<number[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [toast, setToast] = useState("");

  // 1. Ocultar LoadingScreen tras 2,6 segundos
  useEffect(() => {
    const timer = window.setTimeout(() => setShowIntro(false), 2650);
    return () => window.clearTimeout(timer);
  }, []);

  // 2. Ocultar el aviso flotante tras 2,2 segundos
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // 3. Cargar los libros reales desde back-libro-api (GET /books)
  const loadBooks = async () => {
    setError(null);
    setLoadingBooks(true);
    try {
      const data = await booksService.getBooks();
      setBooks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar los libros");
    } finally {
      setLoadingBooks(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  // Filtro en vivo por título o autor
  const filteredBooks = useMemo(
    () =>
      books.filter((book) =>
        `${book.name} ${book.author}`.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [books, query]
  );

  // Agrupa el carrito con cantidades para CartDrawer
  const cartItems = useMemo(
    () =>
      books
        .map((book) => ({
          ...book,
          quantity: cart.filter((id) => id === book.id).length,
        }))
        .filter((book) => book.quantity > 0),
    [books, cart]
  );

  const addToCart = (id: number) => {
    setCart((items) => [...items, id]);
    setToast("Libro añadido a tu bolsa");
  };

  const removeFromCart = (id: number) => {
    setCart((items) => {
      const index = items.lastIndexOf(id);
      return index === -1 ? items : items.filter((_, i) => i !== index);
    });
  };

  const toggleFavorite = (id: number) => {
    setFavorites((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id]
    );
  };

  // Crear o editar libro en PostgreSQL
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const payload = {
      name: name.trim(),
      author: author.trim(),
      year: year.trim() ? Number(year) : undefined,
    };

    try {
      if (editingId !== null) {
        await booksService.updateBook(editingId, payload);
        setToast("Libro actualizado");
      } else {
        await booksService.createBook(payload);
        setToast("Libro añadido al catálogo");
      }
      resetForm();
      await loadBooks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar el libro");
    }
  };

  const startEdit = (book: Book) => {
    setEditingId(book.id);
    setName(book.name);
    setAuthor(book.author);
    setYear(book.year ? String(book.year) : "");
    setFormOpen(true);
    window.scrollTo({ top: 620, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setAuthor("");
    setYear("");
    setFormOpen(false);
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await booksService.deleteBook(id);
      setCart((items) => items.filter((itemId) => itemId !== id));
      setToast("Libro eliminado");
      await loadBooks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al borrar el libro");
    }
  };

  const handleCheckout = () => {
    if (!user) {
      setCartOpen(false);
      onRequireLogin();
      return;
    }
    setCart([]);
    setCartOpen(false);
    setToast("¡Pedido realizado! Gracias por tu compra.");
  };

  const handleToggleForm = () => {
    if (!user) {
      onRequireLogin();
      return;
    }
    if (formOpen) {
      resetForm();
    } else {
      setFormOpen(true);
    }
  };

  return (
    <>
      {showIntro && <LoadingScreen />}

      <div className={showIntro ? "h-screen overflow-hidden" : "page-enter"}>
        <Navbar
          user={user}
          query={query}
          onQueryChange={setQuery}
          cartCount={cart.length}
          onOpenCart={() => setCartOpen(true)}
          onOpenLogin={onRequireLogin}
          onLogout={onLogout}
        />

        <main>
          <HeroSection />

          {/* Catálogo conectado a PostgreSQL */}
          <section id="seleccion" className="bg-[#f7f1e6] px-5 py-20 text-[#173a32] sm:px-8 sm:py-28">
            <div className="mx-auto max-w-[1320px]">
              <div className="mb-12 flex flex-col justify-between gap-6 border-b border-[#173a32]/20 pb-7 sm:flex-row sm:items-end">
                <div>
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[.25em] text-[#a6533e]">
                    Catálogo real · PostgreSQL
                  </p>
                  <h2 className="font-display text-5xl tracking-tight sm:text-6xl">
                    Novedades de la semana
                  </h2>
                </div>
                <button
                  onClick={handleToggleForm}
                  className="flex w-fit items-center gap-3 bg-[#173a32] px-5 py-3 text-xs font-bold uppercase tracking-[.12em] text-[#f7f1e6] transition hover:bg-[#245146]"
                >
                  {formOpen ? "Cerrar formulario" : "+ Añadir libro"}
                </button>
              </div>

              {error && (
                <div className="mb-8 border border-[#a6533e]/40 bg-[#a6533e]/10 px-5 py-4 text-sm text-[#8a3a26]">
                  {error}
                </div>
              )}

              {/* Formulario desplegable de Crear / Editar */}
              {formOpen && (
                <BookForm
                  isEditing={editingId !== null}
                  name={name}
                  author={author}
                  year={year}
                  onNameChange={setName}
                  onAuthorChange={setAuthor}
                  onYearChange={setYear}
                  onSubmit={handleSubmit}
                  onCancel={resetForm}
                />
              )}

              {loadingBooks ? (
                <p className="py-20 text-center font-display text-3xl text-[#173a32]/60">
                  Cargando catálogo...
                </p>
              ) : filteredBooks.length > 0 ? (
                <div className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredBooks.map((book) => (
                    <article key={book.id} className="group">
                      <div className="relative grid min-h-[380px] place-items-center bg-[#ede4d4] py-10">
                        <span className="absolute left-4 top-4 bg-[#f7f1e6] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.15em]">
                          {book.year ?? "Nuevo"}
                        </span>
                        <button
                          onClick={() => toggleFavorite(book.id)}
                          className={`absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-[#f7f1e6] transition ${
                            favorites.includes(book.id) ? "text-[#a6533e]" : "text-[#173a32]"
                          }`}
                          aria-label="Añadir a favoritos"
                        >
                          <svg
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill={favorites.includes(book.id) ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="1.7"
                          >
                            <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z" />
                          </svg>
                        </button>
                        <BookCover book={book} />
                      </div>

                      <div className="pt-5">
                        <h3 className="font-display text-2xl leading-tight">{book.name}</h3>
                        <p className="mt-1 text-sm text-[#173a32]/58">{book.author}</p>

                        <div className="mt-5 flex items-center justify-between border-t border-[#173a32]/15 pt-4">
                          <span className="font-semibold">19,95 €</span>
                          <button
                            onClick={() => addToCart(book.id)}
                            className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.12em] transition hover:text-[#a6533e]"
                          >
                            Añadir <Icon name="bag" size={16} />
                          </button>
                        </div>

                        {/* Solo visibles para role === "admin" */}
                        {user?.role === "admin" && (
                          <div className="mt-3 flex gap-3 text-[11px] font-semibold uppercase tracking-wider">
                            <button
                              onClick={() => startEdit(book)}
                              className="text-[#173a32]/70 underline underline-offset-4 hover:text-[#173a32]"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => handleDelete(book.id)}
                              className="text-[#a6533e] underline underline-offset-4 hover:text-[#7a3423]"
                            >
                              Borrar
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="py-24 text-center">
                  <p className="font-display text-4xl">No encontramos ese libro</p>
                  <button className="mt-4 text-sm underline" onClick={() => setQuery("")}>
                    Ver todo el catálogo
                  </button>
                </div>
              )}
            </div>
          </section>

        </main>

        <Footer />

        <CartDrawer
          open={cartOpen}
          items={cartItems}
          totalCount={cart.length}
          onClose={() => setCartOpen(false)}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onCheckout={handleCheckout}
        />

        {toast && (
          <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 bg-[#173a32] px-6 py-4 text-sm font-semibold text-white shadow-2xl">
            {toast}
          </div>
        )}
      </div>
    </>
  );
}