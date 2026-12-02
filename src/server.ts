/*
================================================================================
📍 PASO 1 DE 7: server.ts (El Interruptor que enciende el servidor)
--------------------------------------------------------------------------------
📝 Tu nota: Se encarga de inicializar PostgreSQL (tablas `books` y `users`) y
            abrir el puerto 3001 para recibir y responder peticiones.

⬅️ VIENE DE:  Comando `npm run dev` en la terminal (arranque).
⚙️ QUÉ HACE:  1. Ejecuta `initDatabase()` y `initUsersTable()`.
              2. Importa la aplicación desde `app.ts` y abre el puerto 3001.
➡️ VA HACIA:  Paso 2 -> `src/app.ts` (donde entran todas las peticiones).

🗺️ MAPA DEL FLUJO:
   ⭐[1. server.ts] ➔ [2. app.ts] ➔ [3. auth/book.routes] ➔ [4. auth.middleware] ➔ [5. controller] ➔ [6. service] ➔ [7. repository]
================================================================================
*/

import app from "./app.js";
import { env } from "./common/config/env.js";
import { initDatabase } from "./database/migrations/001_create_books_table.js";
//import { initUsersTable } from "./database/migrations/002_create_users_table.js";

const PORT = env.PORT;

const startServer = async (): Promise<void> => {
  await initDatabase();
 // await initUsersTable();

  app.listen(PORT, () => {
    console.log(`[Server] Servidor escuchando en http://localhost:${PORT}`);
  });
};

startServer();