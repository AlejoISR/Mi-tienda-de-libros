/*
================================================================================
🧪 TESTS DE INTEGRACIÓN: books.test.ts (El Inspector de Calidad)
--------------------------------------------------------------------------------
📝 Tu nota: Comprueba de forma automática que todos los endpoints de libros
            (GET, POST, PUT, DELETE y errores 400/404) funcionan bien contra
            PostgreSQL usando un JWT válido, sin levantar el puerto 3001.

⬅️ USA:       `src/app.ts` (Express), migraciones (`books` y `users`) y `pool`.
⚙️ QUÉ HACE:  Obtiene un JWT de `user` (para `GET`/`POST`) y un JWT de `admin`
              (para `PUT`/`DELETE`) en `beforeAll` y lanza los 9 tests con Supertest.
================================================================================
*/

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../../../app.js";
import { initDatabase } from "../../../database/migrations/001_create_books_table.js";
import { initUsersTable } from "../../../database/migrations/002_create_users_table.js";
import { pool } from "../../../database/pool.js";

const TEST_USER = {
  email: "books-test@example.com",
  password: "password123",
};

const ADMIN_USER = {
  email: "admin@libreria.com",
  password: "Admin1234",
};

describe("API de Libros", () => {
  let userToken: string;
  let adminToken: string;

  // Preparación: asegura tablas, obtiene token de usuario normal (GET/POST) y de admin (PUT/DELETE)
  beforeAll(async () => {
    await initDatabase();
    await initUsersTable();

    await pool.query("DELETE FROM users WHERE email = $1", [TEST_USER.email]);

    await request(app).post("/auth/register").send(TEST_USER);
    const userLogin = await request(app).post("/auth/login").send(TEST_USER);
    userToken = userLogin.body.token;

    const adminLogin = await request(app).post("/auth/login").send(ADMIN_USER);
    adminToken = adminLogin.body.token;
  });

  // Limpieza: borra el usuario de prueba y cierra la conexión con PostgreSQL
  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE email = $1", [TEST_USER.email]);
    await pool.end();
  });

  // 1- Test: Busca todos los libros con usuario normal (GET /books -> 200)
  it("GET /books debe devolver 200 y una lista de libros", async () => {
    const res = await request(app)
      .get("/books")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  let createdBookId: number;

  // 2- Test: Crea un libro nuevo con usuario normal y limpia espacios (POST /books -> 201)
  it("POST /books debe crear un libro (201) y limpiar espacios", async () => {
    const res = await request(app)
      .post("/books")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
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
    const res = await request(app)
      .get(`/books/${createdBookId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(createdBookId);
    expect(res.body.name).toBe("Libro de Prueba");
  });

  // 4- Test: Actualiza parcialmente un libro como ADMIN (PUT /books/:id -> 200)
  it("PUT /books/:id debe actualizar solo el año siendo admin (200)", async () => {
    const res = await request(app)
      .put(`/books/${createdBookId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ year: 2026 });

    expect(res.status).toBe(200);
    expect(res.body.year).toBe(2026);
    expect(res.body.name).toBe("Libro de Prueba");
  });

  // 5- Test: Borra el libro de prueba como ADMIN (DELETE /books/:id -> 200)
  it("DELETE /books/:id debe borrar el libro de prueba siendo admin (200)", async () => {
    const res = await request(app)
      .delete(`/books/${createdBookId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
  });

  // 6- Test Error 400: Rechaza un ID que no es numérico (GET /books/abc -> 400)
  it("GET /books/abc debe devolver 400 si el ID no es un número", async () => {
    const res = await request(app)
      .get("/books/abc")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  // 7- Test Error 404: Devuelve no encontrado si el ID no existe (GET /books/999999 -> 404)
  it("GET /books/999999 debe devolver 404 si el libro no existe", async () => {
    const res = await request(app)
      .get("/books/999999")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  // 8- Test Error 400: Rechaza crear un libro si faltan campos obligatorios (POST /books -> 400)
  it("POST /books debe devolver 400 si faltan campos obligatorios", async () => {
    const res = await request(app)
      .post("/books")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        name: "",
        author: "Autor sin título",
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  // 9- Test Error 404: Devuelve no encontrado al intentar borrar un ID inexistente como admin (DELETE /books/999999 -> 404)
  it("DELETE /books/999999 debe devolver 404 si el libro no existe", async () => {
    const res = await request(app)
      .delete("/books/999999")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});
