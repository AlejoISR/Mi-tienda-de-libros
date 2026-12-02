/*
================================================================================
🧪 TESTS DE INTEGRACIÓN: auth.test.ts (Inspector del Módulo Auth)
--------------------------------------------------------------------------------
📝 Tu nota: Comprueba registro con contraseña hasheada en PostgreSQL, login con
            JWT, rechazo `401` (sin token / falso / caducado), Rate Limiter `429`
            (5 fallos -> bloqueo 2 min) y control de roles `403` (`user` vs `admin`).
================================================================================
*/

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../../../app.js";
import { env } from "../../../common/config/env.js";
import { initDatabase } from "../../../database/migrations/001_create_books_table.js";
import { initUsersTable } from "../../../database/migrations/002_create_users_table.js";
import { pool } from "../../../database/pool.js";

const TEST_USER = {
  email: "auth-test@example.com",
  password: "MiPasswordSegura123",
};

describe("Módulo de Autenticación (Auth + JWT)", () => {
  let validToken: string;

  // Preparación: asegura que las tablas existan y limpia el usuario de prueba
  beforeAll(async () => {
    await initDatabase();
    await initUsersTable();
    await pool.query("DELETE FROM users WHERE email = $1", [TEST_USER.email]);
  });

  // Limpieza: borra el usuario de prueba y cierra la conexión con PostgreSQL
  afterAll(async () => {
    await pool.query("DELETE FROM users WHERE email = $1", [TEST_USER.email]);
    await pool.end();
  });

  // 1- Test: Registra un usuario nuevo (201) y verifica que la contraseña se guarde HASHEADA
  it("POST /auth/register debe crear el usuario (201) y guardar la contraseña hasheada", async () => {
    const res = await request(app).post("/auth/register").send(TEST_USER);

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.email).toBe(TEST_USER.email);
    expect(res.body.password_hash).toBeUndefined(); // Nunca se expone el hash

    // Comprobamos directamente en PostgreSQL que NO se guardó en texto plano
    const dbUser = await pool.query("SELECT password_hash FROM users WHERE email = $1", [
      TEST_USER.email,
    ]);
    expect(dbUser.rows[0].password_hash).not.toBe(TEST_USER.password);
    expect(dbUser.rows[0].password_hash.startsWith("$2")).toBe(true);
  });

  // 2- Test Error 409: Impide registrar dos veces el mismo email
  it("POST /auth/register debe devolver 409 si el email ya está registrado", async () => {
    const res = await request(app).post("/auth/register").send(TEST_USER);

    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  // 3- Test Error 401: Rechaza login si la contraseña no coincide
  it("POST /auth/login debe devolver 401 con contraseña incorrecta", async () => {
    const res = await request(app).post("/auth/login").send({
      email: TEST_USER.email,
      password: "PasswordIncorrecta",
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  // 4- Test: Inicia sesión correctamente (200) y devuelve un token JWT
  it("POST /auth/login debe devolver 200 y un token JWT válido", async () => {
    const res = await request(app).post("/auth/login").send(TEST_USER);

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(TEST_USER.email);

    validToken = res.body.token;
  });

  // 5- Test Seguridad 401: Bloquea acceso a /books si no se envía token
  it("GET /books debe devolver 401 si no se envía token de sesión", async () => {
    const res = await request(app).get("/books");

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  // 6- Test Seguridad 401: Bloquea acceso a /books si el token es falso o manipulado
  it("GET /books debe devolver 401 si el token es inválido", async () => {
    const res = await request(app)
      .get("/books")
      .set("Authorization", "Bearer token.falso.manipulado");

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  // 7- Test Seguridad 401: Bloquea acceso a /books si el token JWT ya caducó
  it("GET /books debe devolver 401 si el token ha expirado", async () => {
    const expiredToken = jwt.sign(
      { userId: 1, email: TEST_USER.email },
      env.JWT_SECRET,
      { expiresIn: "-1s" }
    );

    const res = await request(app)
      .get("/books")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toContain("expirado");
  });

  // 8- Test Acceso Permitido 200: Permite entrar a /books con el JWT válido del login
  it("GET /books debe devolver 200 con un token JWT válido", async () => {
    const res = await request(app)
      .get("/books")
      .set("Authorization", `Bearer ${validToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // 9- Test Rate Limiter 429: Bloquea 2 minutos tras 5 intentos fallidos de login
  it("POST /auth/login debe devolver 429 tras 5 intentos fallidos seguidos", async () => {
    const blockedEmail = "ratelimit-test@example.com";

    // Los primeros 5 intentos fallidos devuelven 401
    for (let i = 0; i < 5; i++) {
      const res = await request(app).post("/auth/login").send({
        email: blockedEmail,
        password: "PasswordMala",
      });
      expect(res.status).toBe(401);
    }

    // El 6º intento ya queda bloqueado con 429 Too Many Requests
    const blockedRes = await request(app).post("/auth/login").send({
      email: blockedEmail,
      password: "PasswordMala",
    });

    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body.error).toContain("Demasiados intentos fallidos");
  });

  // 10- Test Permisos 403: Un usuario normal ('user') NO puede editar ni borrar libros
  it("PUT y DELETE /books/:id deben devolver 403 si el token es de un usuario normal", async () => {
    const putRes = await request(app)
      .put("/books/1")
      .set("Authorization", `Bearer ${validToken}`)
      .send({ year: 2026 });

    expect(putRes.status).toBe(403);
    expect(putRes.body.error).toContain("administrador");

    const deleteRes = await request(app)
      .delete("/books/1")
      .set("Authorization", `Bearer ${validToken}`);

    expect(deleteRes.status).toBe(403);
  });
});
