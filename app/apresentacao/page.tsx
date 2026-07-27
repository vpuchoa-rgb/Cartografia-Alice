"use client";

import React, { useState, useEffect, useRef } from "react";
import { Stage, Layer, Image as KonvaImage, Text, Group, Path, Line } from "react-konva";
import useImage from "use-image";
import { Volume2, VolumeX, BookOpen, ArrowLeft } from "lucide-react";

const DESENHOS_SVG: Record<string, string> = {
  castelo: "M2 22h20V10l-4-4v4h-2V6l-4-4-4 4v4H6V6L2 10v12zm4-2v-4h4v4H6zm8 0v-4h4v4h-4z",
  montanha: "M12 2L1 21h22L12 2zm0 4l6.5 11h-13L12 6z",
  floresta: "M12 2L6 10h3l-4 7h5v5h4v-5h5l-4-7h3L12 2z",
  aldeia: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8h5z",
  caravela: "M4 18l2 3h12l2-3H4zM12 2v14M8 6l4-4 4 4M6 12l6-4 6 4",
  porto: "M2 20h20v2H2v-2zm2-8h2v6H4v-6zm6-6h2v12h-2V6zm6 4h2v8h-2v-8zM12 2l4 4h-8l4-4z",
  torre_mago: "M12 2L8 8h8l-4-6zm-3 7h6v13H9V9zm2 3h2v3h-2v-3z",
  ruinas: "M4 22h4V10H4v12zm7 0h4V6h-4v16zm7 0h4v-8h-4v8zM2 4h20v2H2V4z",
  rosa_ventos: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z",
  pantano: "M2 18c4 0 4-2 8-2s4 2 8 2 4-2 4-2v2c0 0-2 2-6 2s-4-2-8-2-4 2-6 2H2v-2zm3-6a3 3 0 1 1 6 0 3 3 0 0 1-6 0z",
  estabulo: "M19 12h-2V6a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v6H5a2 2 0 0 0-2 2v6h18v-6a2 2 0 0 0-2-2zm-8-6h2v6h-2V6zm-2 12v-4h6v4H9z",
  carroagem: "M5 11h14v4H5zm-2 4h18v2H3zm3 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm12 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 6l5-3 5 3v3H7V6z",
  torre_vigia: "M10 2h4v3h-4V2zm-2 3h8v3H8V5zm1 3h6v13H9V8zm2 3h2v3h-2v-3z",
};

export default function PaginaApresentacao() {
  const [image] = useImage("/mapa_base.jpg");
  const stageRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [tocarMusica, setTocarMusica] = useState(false);
  const [loreAtiva, setLoreAtiva] = useState<{ titulo: string; texto: string } | null>(null);

  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const [elementos, setElementos] = useState<any[]>([]);
  const [linhas, setLinhas] = useState<any[]>([]);

  useEffect(() => {
    const dadosSalvos = localStorage.getItem("mapa_fantastico_data");
    if (dadosSalvos) {
      try {
        const parsed = JSON.parse(dadosSalvos);
        if (parsed.elementos) setElementos(parsed.elementos);
        if (parsed.linhas) setLinhas(parsed.linhas);
      } catch (e) {
        console.error(e);
      }
    }

    const handleResize = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (image && dimensions.width > 0) {
      const scaleX = dimensions.width / image.width;
      const scaleY = dimensions.height / image.height;
      const fitScale = Math.min(scaleX, scaleY);
      setScale(fitScale);
      setPosition({
        x: (dimensions.width - image.width * fitScale) / 2,
        y: (dimensions.height - image.height * fitScale) / 2,
      });
    }
  }, [image, dimensions.width, dimensions.height]);

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.08;
    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };

    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    if (newScale < 0.1 || newScale > 8) return;

    setScale(newScale);
    setPosition({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;

    if (tocarMusica) {
      audioRef.current.pause();
      setTocarMusica(false);
    } else {
      audioRef.current.volume = 0.5; // Volume a 50%
      audioRef.current
        .play()
        .then(() => setTocarMusica(true))
        .catch((err) => console.error("Erro ao tocar áudio:", err));
    }
  };

  return (
    <div className="relative w-screen h-screen bg-[#090705] text-amber-100 overflow-hidden font-serif select-none">
      {/* ELEMENTO DE ÁUDIO APONTANDO PARA O MP3 LOCAL */}
      <audio ref={audioRef} loop preload="auto" src="/taverna.mp3" />

      {/* BARRA SUPERIOR DE CONTROLES */}
      <div className="absolute top-4 left-4 right-4 z-30 flex justify-between items-center pointer-events-none">
        <button
          onClick={() => window.close()}
          className="pointer-events-auto bg-[#16120e]/90 border border-amber-900/60 text-amber-400 px-3.5 py-2 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-2 text-xs font-semibold hover:bg-amber-900/40 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar ao Editor
        </button>

        <button
          onClick={toggleAudio}
          className={`pointer-events-auto px-4 py-2 rounded-xl border backdrop-blur-md shadow-2xl flex items-center gap-2 text-xs font-bold transition-all ${
            tocarMusica
              ? "bg-amber-600/50 border-amber-400 text-amber-100 animate-pulse shadow-amber-500/20"
              : "bg-[#16120e]/90 border-amber-900/60 text-amber-400/80 hover:bg-amber-900/40"
          }`}
        >
          {tocarMusica ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-amber-600" />}
          {tocarMusica ? "Música Medieval (Tocando)" : "Tocar Música de Taverna"}
        </button>
      </div>

      {/* EXIBIÇÃO DA HISTÓRIA AO CLICAR EM UM LOCAL */}
      {loreAtiva && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-11/12 max-w-xl bg-[#16120e]/95 border border-amber-700/80 p-5 rounded-2xl shadow-2xl backdrop-blur-md">
          <div className="flex justify-between items-center border-b border-amber-900/40 pb-2 mb-2">
            <h3 className="text-amber-400 font-bold text-sm uppercase flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-500" /> {loreAtiva.titulo}
            </h3>
            <button onClick={() => setLoreAtiva(null)} className="text-amber-500/70 hover:text-amber-200 text-xs font-bold">
              Fechar ✕
            </button>
          </div>
          <p className="text-xs text-amber-100/90 leading-relaxed italic font-serif">
            {loreAtiva.texto || "Nenhum trecho de história escrito para este local ainda."}
          </p>
        </div>
      )}

      {/* CANVAS NÍTIDO DA APRESENTAÇÃO */}
      <Stage
        width={dimensions.width}
        height={dimensions.height}
        ref={stageRef}
        onWheel={handleWheel}
        draggable
        x={position.x}
        y={position.y}
        scaleX={scale}
        scaleY={scale}
        pixelRatio={typeof window !== "undefined" ? Math.max(window.devicePixelRatio, 2) : 2}
      >
        <Layer>
          {image && <KonvaImage image={image} />}

          {/* TRILHOS E MURALHAS */}
          {linhas.map((l) => (
            <Group key={l.id}>
              <Line
                points={l.points}
                stroke={l.tipo === "trilhos" ? "#1c1917" : "#3f3f46"}
                strokeWidth={l.tipo === "trilhos" ? 5 : 9}
                dash={l.tipo === "trilhos" ? [8, 6] : [12, 4]}
              />
              <Text
                text={l.label}
                x={l.points[0] + 15}
                y={l.points[1] - 15}
                fontSize={15}
                fontFamily="serif"
                fontStyle="bold"
                fill="#fbbf24"
                stroke="#000000"
                strokeWidth={1}
                onClick={() => setLoreAtiva({ titulo: l.label, texto: l.lore || "" })}
              />
            </Group>
          ))}

          {/* ESTRUTURAS */}
          {elementos.map((el) => {
            const path = DESENHOS_SVG[el.tipo] || DESENHOS_SVG.castelo;
            return (
              <Group
                key={el.id}
                x={el.x}
                y={el.y}
                scaleX={el.escala}
                scaleY={el.escala}
                rotation={el.rotacao}
                onClick={() => setLoreAtiva({ titulo: el.label, texto: el.lore || "" })}
              >
                <Path data={path} fill={el.cor} stroke="#1c1917" strokeWidth={1} scaleX={1.5} scaleY={1.5} x={0} y={0} />
                <Text
                  text={el.label}
                  fontSize={16}
                  fontFamily="serif"
                  fontStyle="bold"
                  fill={el.corTexto || "#fbbf24"}
                  stroke="#000000"
                  strokeWidth={1.2}
                  x={28}
                  y={8}
                />
              </Group>
            );
          })}
        </Layer>
      </Stage>
    </div>
  );
}