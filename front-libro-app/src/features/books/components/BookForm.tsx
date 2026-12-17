/*
================================================================================
📝 FORMULARIO DE LIBRO (FRONT): components/BookForm.tsx (Crear / Editar)
--------------------------------------------------------------------------------
📝 Tu nota: Formulario reutilizable para crear un libro nuevo (`POST /books`) o
            editar uno existente (`PUT /books/:id` si eres `admin`).

⬅️ VIENE DE:  `features/books/BooksPage.tsx`
⚙️ QUÉ HACE:  Captura título, autor y año opcional, y delega el guardado a `onSubmit`.

🗺️ MAPA DEL FLUJO (CRUD):
   ⭐[BookForm.tsx] ➔ [BooksPage.tsx] ➔ [books.service.ts] ➔ [request.ts] ➔ (POST/PUT /books)
================================================================================
*/

import type { FormEvent } from "react";

interface BookFormProps {
  isEditing: boolean;
  name: string;
  author: string;
  year: string;
  onNameChange: (value: string) => void;
  onAuthorChange: (value: string) => void;
  onYearChange: (value: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export function BookForm({
  isEditing,
  name,
  author,
  year,
  onNameChange,
  onAuthorChange,
  onYearChange,
  onSubmit,
  onCancel,
}: BookFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="mb-14 grid gap-4 border border-[#173a32]/15 bg-[#ede4d4] p-6 sm:grid-cols-4 sm:items-end"
    >
      <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider">
        Título
        <input
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Ej. El Quijote"
          required
          className="border border-[#173a32]/25 bg-[#f7f1e6] px-3 py-2.5 text-sm font-normal normal-case outline-none focus:border-[#173a32]"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider">
        Autor
        <input
          value={author}
          onChange={(e) => onAuthorChange(e.target.value)}
          placeholder="Ej. Cervantes"
          required
          className="border border-[#173a32]/25 bg-[#f7f1e6] px-3 py-2.5 text-sm font-normal normal-case outline-none focus:border-[#173a32]"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider">
        Año (opcional)
        <input
          type="number"
          value={year}
          onChange={(e) => onYearChange(e.target.value)}
          placeholder="1605"
          className="border border-[#173a32]/25 bg-[#f7f1e6] px-3 py-2.5 text-sm font-normal normal-case outline-none focus:border-[#173a32]"
        />
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 bg-[#173a32] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#245146]"
        >
          {isEditing ? "Guardar" : "Crear"}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={onCancel}
            className="border border-[#173a32]/30 px-3 py-2.5 text-xs font-bold uppercase"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
