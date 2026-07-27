"use client";

import dynamic from "next/dynamic";

const MapaInterativo = dynamic(
  () => import("./components/MapaInterativo"),
  { 
    ssr: false,
    loading: () => (
      <div className="w-screen h-screen bg-[#0d0b09] flex items-center justify-center text-amber-500 font-serif">
        Carregando Forja do Mundo...
      </div>
    )
  }
);

export default function Home() {
  return (
    <main className="w-screen h-screen overflow-hidden">
      <MapaInterativo mapaUrl="/mapa_base.jpg" />
    </main>
  );
}