/*
================================================================================
🧪 TESTS DE INTEGRACIÓN: books.test.ts (El Inspector de Calidad)
--------------------------------------------------------------------------------
📝 Tu nota: Comprueba de forma automática que todos los endpoints de libros
            (GET, POST, PUT, DELETE y errores 400/404) funcionan bien contra
            PostgreSQL sin necesidad de levantar el puerto 3001.

⬅️ USA:       `src/app.ts` (Express), `initDatabase` (migración) y `pool` (BD).
⚙️ QUÉ HACE:  Lanza peticiones simuladas con Supertest y verifica con Vitest
              que los códigos HTTP y los datos devueltos sean los esperados.
================================================================================
*/

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { initDatabase } from "../src/database/migrations/001_create_books_table.js";
import { pool } from "../src/database/pool.js";

describe("API de Libros", () => {
  // Preparación: asegura que la tabla 'books' existe antes de lanzar los tests
  beforeAll(async () => {
    await initDatabase();
  });

  // Limpieza: cierra la conexión con PostgreSQL al terminar todos los tests
  afterAll(async () => {
    await pool.end();
  });

  // 1- Test: Busca todos los libros (GET /books -> 200)
  it("GET /books debe devolver 200 y una lista de libros", async () => {
    const res = await request(app).get("/books");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  let createdBookId: number;

  // 2- Test: Crea un libro nuevo y limpia espacios en blanco (POST /books -> 201)
  it("POST /books debe crear un libro (201) y limpiar espacios", async () => {
    const res = await request(app).post("/books").send({
      name: "  Libro de Prueba  ",
      author: "  Autor Test  ",
      year: 2024,
    });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.name).toBe("Libro de Prueba");
    expect(res.body.author).toBe("Autor Test");
    expect(res.body.year).toBe(2024);

    createdBookId = res.body.id;
  });

  // 3- Test: Busca un libro concreto por su ID (GET /books/:id -> 200)
  it("GET /books/:id debe devolver el libro creado (200)", async () => {
    const res = await request(app).get(`/books/${createdBookId}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(createdBookId);
    expect(res.body.name).toBe("Libro de Prueba");
  });

  // 4- Test: Actualiza parcialmente un libro manteniendo los demás campos (PUT /books/:id -> 200)
  it("PUT /books/:id debe actualizar solo el año y mantener el resto (200)", async () => {
    const res = await request(app)
      .put(`/books/${createdBookId}`)
      .send({ year: 2026 });

    expect(res.status).toBe(200);
    expect(res.body.year).toBe(2026);
    expect(res.body.name).toBe("Libro de Prueba");
  });

  // 5- Test: Borra el libro de prueba para dejar la base de datos limpia (DELETE /books/:id -> 200)
  it("DELETE /books/:id debe borrar el libro de prueba (200)", async () => {
    const res = await request(app).delete(`/books/${createdBookId}`);

    expect(res.status).toBe(200);
  });

  // 6- Test Error 400: Rechaza un ID que no es numérico (GET /books/abc -> 400)
  it("GET /books/abc debe devolver 400 si el ID no es un número", async () => {
    const res = await request(app).get("/books/abc");

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  // 7- Test Error 404: Devuelve no encontrado si el ID no existe (GET /books/999999 -> 404)
  it("GET /books/999999 debe devolver 404 si el libro no existe", async () => {
    const res = await request(app).get("/books/999999");

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  // 8- Test Error 400: Rechaza crear un libro si faltan campos obligatorios (POST /books -> 400)
  it("POST /books debe devolver 400 si faltan campos obligatorios", async () => {
    const res = await request(app).post("/books").send({
      name: "",
      author: "Autor sin título",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  // 9- Test Error 404: Devuelve no encontrado al intentar borrar un ID inexistente (DELETE /books/999999 -> 404)
  it("DELETE /books/999999 debe devolver 404 si el libro no existe", async () => {
    const res = await request(app).delete("/books/999999");

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});