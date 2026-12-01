/*
================================================================================
📘 CONTRATOS DE DATOS: auth.types.ts (Tipos del Módulo Auth)
--------------------------------------------------------------------------------
📝 Tu nota: Archivo transversal (sin paso numérico): define los moldes de datos
            que comparten `auth.repository`, `auth.service` y `auth.middleware`.
            `PublicUser` nunca incluye `password_hash` para no filtrarlo nunca.

⬅️ USADO POR: `auth.repository.ts`, `auth.service.ts` y `auth.middleware.ts`.
================================================================================
*/

export interface User{
    id:number;
    email: string;
    password_hash: string;
    created_at: Date;
}

export interface PublicUser{
    id: number;
    email: string;
}

export interface AuthCredentials {
    email: string;
    password: string;
}

export interface JwtPayload {
    userId: number;
    email: string;
}