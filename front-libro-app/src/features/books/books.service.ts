import { apiRequest } from "../../shared/api/request";
import type { Book, BookInput } from "../../shared/types";

export function getBooks(): Promise<Book[]> {
  return apiRequest<Book[]>("/books");
}

export function createBook(input: BookInput): Promise<Book> {
  return apiRequest<Book>("/books", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBook(id: number, input: Partial<BookInput>): Promise<Book> {
  return apiRequest<Book>(`/books/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function deleteBook(id: number): Promise<void> {
  return apiRequest<void>(`/books/${id}`, {
    method: "DELETE",
  });
}