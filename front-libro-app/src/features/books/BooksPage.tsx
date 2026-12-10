import { useEffect, useState } from "react";
import * as booksService from "./books.service";
import type { Book, User } from "../../shared/types";

interface BooksPageProps {
  user: User;
  onLogout: () => void;
}

export function BooksPage({ user, onLogout }: BooksPageProps) {
  const isAdmin = user.role === "admin";

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado del formulario (sirve tanto para crear como para editar)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");

  // Carga inicial automática al abrir la pantalla
  const loadBooks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await booksService.getBooks();
      setBooks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando libros");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setAuthor("");
    setYear("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload = {
      name: name.trim(),
      author: author.trim(),
      year: Number(year),
    };

    try {
      if (editingId !== null) {
        await booksService.updateBook(editingId, payload);
      } else {
        await booksService.createBook(payload);
      }
      resetForm();
      await loadBooks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error guardando libro");
    }
  };

  const handleEdit = (book: Book) => {
    setEditingId(book.id);
    setName(book.name);
    setAuthor(book.author);
    setYear(String(book.year));
  };

  const handleDelete = async (id: number) => {
    setError(null);
    try {
      await booksService.deleteBook(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error borrando libro");
    }
  };

  return (
    <div className="books-page">
      <header className="books-header">
        <div>
          <h1>Librería Alejandro</h1>
          <p className="user-info">
            {user.email}{" "}
            <span className={isAdmin ? "badge badge-admin" : "badge"}>
              {user.role}
            </span>
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onLogout}>
          Cerrar sesión
        </button>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="card">
        <h2>{editingId !== null ? "Editar libro" : "Añadir libro"}</h2>
        <form onSubmit={handleSubmit} className="books-form">
          <input
            type="text"
            placeholder="Título del libro"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Autor"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Año"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            required
          />
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId !== null ? "Guardar cambios" : "Crear libro"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="books-list">
        <h2>Catálogo ({books.length})</h2>
        {loading ? (
          <p>Cargando libros...</p>
        ) : books.length === 0 ? (
          <p>No hay libros todavía.</p>
        ) : (
          <div className="books-grid">
            {books.map((book) => (
              <article key={book.id} className="book-card">
                <h3>{book.name}</h3>
                <p className="book-meta">
                  {book.author} · {book.year}
                </p>
                {isAdmin && (
                  <div className="book-actions">
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => handleEdit(book)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => handleDelete(book.id)}
                    >
                      Borrar
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}