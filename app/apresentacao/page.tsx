"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Stage,
  Layer,
  Image as KonvaImage,
  Text,
  Group,
  Path,
  Line,
} from "react-konva";
import useImage from "use-image";
import { createClient } from "@supabase/supabase-js";
import { ArrowLeft, Volume2, VolumeX, ZoomIn, ZoomOut } from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const DESENHOS_SVG = {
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
  trilhos_ico: "M2 4h20v2H2V4zm0 14h20v2H2v-2zm4-12h2v10H6V6zm6 0h2v10h-2V6zm6 0h2v10h-2V6z",
  muralha_ico: "M2 20h20v2H2v-2zm0-6h20v2H2v-2zm0-6h20v2H2V8zm0-6h4v4H2V2zm8 0h4v4h-4V2zm8 0h4v4h-4V2z",
};

interface ElementoMundo {
  id: string;
  x: number;
  y: number;
  tipo: string;
  label: string;
  escala?: number;
  rotacao?: number;
  cor: string;
  corTexto?: string;
}

interface LinhaConectada {
  id: string;
  tipo: "trilhos" | "muralha";
  points: number[];
  label: string;
  cor: string;
}

export default function PaginaApresentacao() {
  const [image] = useImage("/mapa_base.jpg");
  const stageRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const [elementos, setElementos] = useState<ElementoMundo[]>([]);
  const [linhas, setLinhas] = useState<LinhaConectada[]>([]);
  const [tocandoAudio, setTocandoAudio] = useState(false);

  // Inicializar o áudio da taverna
  useEffect(() => {
    audioRef.current = new Audio("/taverna.mp3");
    audioRef.current.loop = true;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (tocandoAudio) {
      audioRef.current.pause();
      setTocandoAudio(false);
    } else {
      audioRef.current.play().then(() => setTocandoAudio(true)).catch(console.error);
    }
  };

  useEffect(() => {
    async function carregarDados() {
      const { data } = await supabase
        .from("mapa_estado")
        .select("*")
        .eq("id", 1)
        .single();

      if (data) {
        if (data.elementos) setElementos(data.elementos);
        if (data.linhas) setLinhas(data.linhas);
      }
    }

    carregarDados();

    const canal = supabase
      .channel("apresentacao-realtime")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "mapa_estado" },
        (payload: any) => {
          if (payload.new) {
            if (payload.new.elementos) setElementos(payload.new.elementos);
            if (payload.new.linhas) setLinhas(payload.new.linhas);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, []);

  useEffect(() => {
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

  const aplicarZoom = (fator: number) => {
    const newScale = Math.min(Math.max(scale * fator, 0.2), 6);
    setScale(newScale);
  };

  return (
    <div className="relative w-screen h-screen bg-[#090705] overflow-hidden select-none font-serif">
      {/* BOTÕES SUPERIORES DE CONTROLE */}
      <div className="absolute top-4 left-4 z-30 flex items-center gap-3">
        <button
          onClick={() => window.close()}
          className="bg-amber-950/80 border border-amber-600/80 text-amber-200 px-3 py-2 rounded-xl text-xs font-bold shadow-xl backdrop-blur-md flex items-center gap-2 hover:bg-amber-900/60 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Edição
        </button>

        <button
          onClick={toggleAudio}
          className={`p-2 rounded-xl border text-xs font-bold shadow-xl backdrop-blur-md flex items-center gap-2 active:scale-95 transition-all ${
            tocandoAudio
              ? "bg-amber-600/80 border-amber-400 text-amber-950"
              : "bg-amber-950/80 border-amber-600/80 text-amber-200 hover:bg-amber-900/60"
          }`}
          title={tocandoAudio ? "Pausar Som da Taverna" : "Tocar Som da Taverna"}
        >
          {tocandoAudio ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          {tocandoAudio ? "Som Ligado" : "Música Ambientação"}
        </button>
      </div>

      {/* BOTÕES DE ZOOM */}
      <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-2">
        <button
          onClick={() => aplicarZoom(1.25)}
          className="bg-amber-950/90 border border-amber-600/80 text-amber-300 w-11 h-11 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-md active:scale-90 transition-all"
          title="Aproximar Zoom"
        >
          <ZoomIn className="w-5 h-5" />
        </button>
        <button
          onClick={() => aplicarZoom(0.8)}
          className="bg-amber-950/90 border border-amber-600/80 text-amber-300 w-11 h-11 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-md active:scale-90 transition-all"
          title="Afastar Zoom"
        >
          <ZoomOut className="w-5 h-5" />
        </button>
      </div>

      <Stage
        width={dimensions.width}
        height={dimensions.height}
        ref={stageRef}
        draggable={true}
        x={position.x}
        y={position.y}
        scaleX={scale}
        scaleY={scale}
      >
        <Layer>
          {image && <KonvaImage image={image} />}

          {/* Linhas */}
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
                stroke="#000"
                strokeWidth={1}
              />
            </Group>
          ))}

          {/* Elementos */}
          {elementos.map((el) => {
            const path = (DESENHOS_SVG as any)[el.tipo] || DESENHOS_SVG.castelo;
            return (
              <Group
                key={el.id}
                x={el.x}
                y={el.y}
                scaleX={el.escala || 1}
                scaleY={el.escala || 1}
                rotation={el.rotacao || 0}
              >
                <Path data={path} fill={el.cor} stroke="#1c1917" strokeWidth={1} scaleX={1.5} scaleY={1.5} />
                <Text
                  text={el.label}
                  fontSize={16}
                  fontFamily="serif"
                  fontStyle="bold"
                  fill={el.corTexto || "#fbbf24"}
                  stroke="#000"
                  strokeWidth={1.2}
                  x={44}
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