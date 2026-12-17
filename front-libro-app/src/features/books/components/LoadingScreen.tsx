
/*
================================================================================
✨ COMPONENTE VISUAL (FRONT): components/LoadingScreen.tsx (Intro Animada)
--------------------------------------------------------------------------------
📝 Tu nota: Pantalla de bienvenida verde bosque de 2,6s con libro 3D pasando
            páginas y porcentaje animado de 0% a 100% (`setInterval`).

⬅️ VIENE DE:  `features/books/BooksPage.tsx` (controlado por el estado `showIntro`).
⚙️ QUÉ HACE:  Incrementa `progress` cada 120ms y limpia el intervalo al desmontarse.

🗺️ MAPA DEL FLUJO (TIENDA):
   [App.tsx] ➔ [BooksPage.tsx] ➔ ⭐[LoadingScreen.tsx]
================================================================================
*/

import { useEffect, useState } from "react";

export function LoadingScreen() {
  const [progress, setProgress] = useState(0);

  // Sube el porcentaje cada 120ms hasta llegar a 100%
  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((value) => Math.min(value + Math.ceil(Math.random() * 8), 100));
    }, 120);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="loading-screen fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#173a32] text-[#f5eddd]">
      <div className="absolute left-6 top-6 text-[9px] font-semibold uppercase tracking-[0.28em] text-white/45 sm:left-10 sm:top-9">
        Librería independiente · Madrid
      </div>
      <div className="absolute right-6 top-6 font-display text-sm italic text-[#d7c39b] sm:right-10 sm:top-9">
        Est. 1998
      </div>

      <div className="loading-frame flex flex-col items-center border border-white/10 px-10 py-14 sm:px-24 sm:py-16">
        <div className="loading-book mb-8">
          <div />
          <div />
          <div />
        </div>
        <p className="font-display text-4xl tracking-tight sm:text-5xl">La Buena Página</p>
        <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.38em] text-[#d7c39b]">
          Abriendo un nuevo capítulo
        </p>
        <div className="mt-10 h-px w-44 overflow-hidden bg-white/20 sm:w-56">
          <div className="loading-line h-full bg-[#d7c39b]" />
        </div>
        <div className="mt-4 flex w-44 justify-between text-[9px] uppercase tracking-[0.16em] text-white/40 sm:w-56">
          <span>Preparando historias</span>
          <span className="loading-percent">{progress}%</span>
        </div>
      </div>

      <p className="absolute bottom-7 text-[9px] uppercase tracking-[0.25em] text-white/30">
        Lee · Imagina · Descubre
      </p>
    </div>
  );
}