/*
================================================================================
📖 ARCHIVO DE APOYO (FRONT): shared/types/index.ts (Contratos de Datos)
--------------------------------------------------------------------------------
📝 Tu nota: Es el diccionario de moldes de TypeScript del frontend. Refleja
            exactamente los datos que devuelve `back-libro-api` (`User`,
            `LoginResponse`, `Book`) para evitar errores de nombres o tipos.

🔗 QUIÉN LO USA: Todos los módulos (`features/auth`, `features/books` y `App.tsx`).
                 Recuerda la regla: `shared/` nunca importa nada de `features/`.

🗺️ MAPA DEL FLUJO (TIPOS FRONT):
   ⭐[shared/types/index.ts] ➔ [App.tsx / features/auth / features/books]
================================================================================
*/

export type UserRole = "user" | "admin";

export interface User{
    id: number;
    email: string;
    role: UserRole;
}

export interface LoginResponse {
    token : string;
    user: User;
}

export interface Book {
    id: number;
    name: string;
    author: string;
    year?: number;
}

export interface BookInput {
    name: string;
    author: string;
    year?: number;
}


