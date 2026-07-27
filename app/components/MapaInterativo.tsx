"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Stage,
  Layer,
  Image as KonvaImage,
  Text,
  Group,
  Path,
  Line,
  Circle,
} from "react-konva";
import useImage from "use-image";
import { createClient } from "@supabase/supabase-js";
import {
  Trash2,
  Save,
  BookOpen,
  Scroll,
  RotateCw,
  Maximize,
  Palette,
  Type,
  ChevronLeft,
  Menu,
  Hand,
  GitCommit,
  Pencil,
  Eye,
} from "lucide-react";

// Conexão com o Supabase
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
  pencil_ico: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  trash_ico: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
};

export type TipoCarimbo =
  | "castelo" | "montanha" | "floresta" | "aldeia" | "caravela" | "porto"
  | "torre_mago" | "ruinas" | "rosa_ventos" | "pantano" | "estabulo" | "carroagem"
  | "torre_vigia" | "trilhos" | "muralha";

interface CarimboAsset {
  tipo: TipoCarimbo;
  nome: string;
  categoria: "Construções" | "Geografia & Natureza" | "Navegação & Mar" | "Infraestrutura & Vias";
  svgPath: string;
  corPadrao: string;
  isLinhaConectada?: boolean;
}

const CATALOGO_CARIMBOS: CarimboAsset[] = [
  { tipo: "castelo", nome: "Castelo de Pedra", categoria: "Construções", svgPath: DESENHOS_SVG.castelo, corPadrao: "#451a03" },
  { tipo: "aldeia", nome: "Povoado / Vila", categoria: "Construções", svgPath: DESENHOS_SVG.aldeia, corPadrao: "#78350f" },
  { tipo: "estabulo", nome: "Estábulo / Cavalaria", categoria: "Construções", svgPath: DESENHOS_SVG.estabulo, corPadrao: "#78350f" },
  { tipo: "torre_vigia", nome: "Torre de Vigia", categoria: "Construções", svgPath: DESENHOS_SVG.torre_vigia, corPadrao: "#451a03" },
  { tipo: "torre_mago", nome: "Torre de Mago", categoria: "Construções", svgPath: DESENHOS_SVG.torre_mago, corPadrao: "#581c87" },
  { tipo: "ruinas", nome: "Ruínas Antigas", categoria: "Construções", svgPath: DESENHOS_SVG.ruinas, corPadrao: "#3f3f46" },
  { tipo: "montanha", nome: "Pico de Montanha", categoria: "Geografia & Natureza", svgPath: DESENHOS_SVG.montanha, corPadrao: "#292524" },
  { tipo: "floresta", nome: "Árvore / Floresta", categoria: "Geografia & Natureza", svgPath: DESENHOS_SVG.floresta, corPadrao: "#14532d" },
  { tipo: "pantano", nome: "Pântano / Névoa", categoria: "Geografia & Natureza", svgPath: DESENHOS_SVG.pantano, corPadrao: "#3f6212" },
  { tipo: "porto", nome: "Porto de Ancoradouro", categoria: "Navegação & Mar", svgPath: DESENHOS_SVG.porto, corPadrao: "#1e3a8a" },
  { tipo: "caravela", nome: "Navio Mercante", categoria: "Navegação & Mar", svgPath: DESENHOS_SVG.caravela, corPadrao: "#1d4ed8" },
  { tipo: "rosa_ventos", nome: "Rosa dos Ventos", categoria: "Navegação & Mar", svgPath: DESENHOS_SVG.rosa_ventos, corPadrao: "#854d0e" },
  { tipo: "carroagem", nome: "Carroagem / Balsa", categoria: "Infraestrutura & Vias", svgPath: DESENHOS_SVG.carroagem, corPadrao: "#854d0e" },
  { tipo: "trilhos", nome: "Trilhos Conectados", categoria: "Infraestrutura & Vias", svgPath: DESENHOS_SVG.trilhos_ico, corPadrao: "#1c1917", isLinhaConectada: true },
  { tipo: "muralha", nome: "Muralha de Pedra", categoria: "Infraestrutura & Vias", svgPath: DESENHOS_SVG.muralha_ico, corPadrao: "#44403c", isLinhaConectada: true },
];

interface ElementoMundo {
  id: string;
  x: number;
  y: number;
  tipo: TipoCarimbo;
  label: string;
  escala: number;
  rotacao: number;
  cor: string;
  corTexto: string;
  lore: string;
}

interface LinhaConectada {
  id: string;
  tipo: "trilhos" | "muralha";
  points: number[];
  label: string;
  cor: string;
  lore?: string;
}

export default function MapaInterativo({ mapaUrl }: { mapaUrl: string }) {
  const [image] = useImage(mapaUrl);
  const stageRef = useRef<any>(null);

  const [sidebarAberta, setSidebarAberta] = useState(true);
  const [modoLuvinha, setModoLuvinha] = useState(false);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);

  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const [elementos, setElementos] = useState<ElementoMundo[]>([]);
  const [linhas, setLinhas] = useState<LinhaConectada[]>([]);
  const [linhaEmConstrucao, setLinhaEmConstrucao] = useState<LinhaConectada | null>(null);

  const [carimboAtivo, setCarimboAtivo] = useState<CarimboAsset | null>(null);
  const [elementoSelecionado, setElementoSelecionado] = useState<ElementoMundo | null>(null);
  const [linhaSelecionada, setLinhaSelecionada] = useState<LinhaConectada | null>(null);

  // Carregar dados iniciais e escutar alterações em tempo real via Supabase
  useEffect(() => {
    async function carregarDadosDoBanco() {
      const { data, error } = await supabase
        .from("mapa_estado")
        .select("*")
        .eq("id", 1)
        .single();

      if (data) {
        if (data.elementos) setElementos(data.elementos);
        if (data.linhas) setLinhas(data.linhas);
      }
    }

    carregarDadosDoBanco();

    // Escutar alterações em tempo real feitas por você ou pela sua irmã
    const canal = supabase
      .channel("mapa-realtime")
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

  // Função centralizada para salvar dados no Supabase e disparar em tempo real
  const salvarNoSupabase = async (novosElementos: ElementoMundo[], novasLinhas: LinhaConectada[]) => {
    setElementos(novosElementos);
    setLinhas(novasLinhas);

    await supabase
      .from("mapa_estado")
      .upsert({ id: 1, elementos: novosElementos, linhas: novasLinhas });
  };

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

  const finalizarLinha = () => {
    if (linhaEmConstrucao && linhaEmConstrucao.points.length >= 4) {
      const novasLinhas = [...linhas, linhaEmConstrucao];
      salvarNoSupabase(elementos, novasLinhas);
    }
    setLinhaEmConstrucao(null);
  };

  const abrirApresentacao = () => {
    window.open("/apresentacao", "_blank");
  };

  const handleStageClick = (e: any) => {
    if (modoLuvinha) return;
    if (e.target !== stageRef.current && e.target.name() !== "imagem-bg") return;

    const stage = stageRef.current;
    const pointerPosition = stage.getPointerPosition();
    const xReal = (pointerPosition.x - position.x) / scale;
    const yReal = (pointerPosition.y - position.y) / scale;

    if (carimboAtivo) {
      if (carimboAtivo.isLinhaConectada) {
        if (!linhaEmConstrucao) {
          setLinhaEmConstrucao({
            id: `line_${Date.now()}`,
            tipo: carimboAtivo.tipo as "trilhos" | "muralha",
            points: [xReal, yReal],
            label: carimboAtivo.nome === "Muralha de Pedra" ? "Muralha Central" : "Linha de Ferro Norte",
            cor: carimboAtivo.corPadrao,
            lore: "",
          });
        } else {
          setLinhaEmConstrucao({
            ...linhaEmConstrucao,
            points: [...linhaEmConstrucao.points, xReal, yReal],
          });
        }
      } else {
        const novoElemento: ElementoMundo = {
          id: `asset_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          x: xReal,
          y: yReal,
          tipo: carimboAtivo.tipo,
          label: carimboAtivo.nome === "Porto de Ancoradouro" ? "Porto de Athenas" : carimboAtivo.nome,
          escala: 1,
          rotacao: 0,
          cor: carimboAtivo.corPadrao,
          corTexto: "#fbbf24",
          lore: "",
        };

        const novosElementos = [...elementos, novoElemento];
        salvarNoSupabase(novosElementos, linhas);
        setElementoSelecionado(novoElemento);
        setLinhaSelecionada(null);
        setSidebarAberta(true);
      }
    } else {
      setElementoSelecionado(null);
      setLinhaSelecionada(null);
    }
  };

  const handleLineNodeDragEnd = (linhaId: string, nodeIndex: number, e: any) => {
    const { x, y } = e.target.position();
    const novasLinhas = linhas.map((l) => {
      if (l.id === linhaId) {
        const newPoints = [...l.points];
        newPoints[nodeIndex * 2] = x;
        newPoints[nodeIndex * 2 + 1] = y;
        const updatedLine = { ...l, points: newPoints };
        if (linhaSelecionada?.id === linhaId) setLinhaSelecionada(updatedLine);
        return updatedLine;
      }
      return l;
    });
    salvarNoSupabase(elementos, novasLinhas);
  };

  const deletarLinha = (id: string) => {
    const novasLinhas = linhas.filter((l) => l.id !== id);
    salvarNoSupabase(elementos, novasLinhas);
    setLinhaSelecionada(null);
  };

  const getCursorStyle = () => {
    if (modoLuvinha) return isDraggingCanvas ? "grabbing" : "grab";
    if (carimboAtivo) return "crosshair";
    return "default";
  };

  return (
    <div
      className="relative w-screen h-screen bg-[#0d0b09] text-amber-100 overflow-hidden font-serif select-none"
      style={{ cursor: getCursorStyle() }}
    >
      {carimboAtivo && carimboAtivo.isLinhaConectada && (
        <div className="absolute top-4 right-4 z-30 bg-amber-950/90 border border-amber-500 text-amber-200 px-4 py-2 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-3 animate-pulse">
          <GitCommit className="w-5 h-5 text-amber-400" />
          <div className="text-xs">
            <p className="font-bold">Desenhando {carimboAtivo.nome}</p>
            <p className="text-[10px] text-amber-400/80">Clique no mapa para criar os vértices da linha.</p>
          </div>
          {linhaEmConstrucao && (
            <button
              onClick={finalizarLinha}
              className="text-xs bg-amber-600 hover:bg-amber-500 text-amber-950 font-bold px-2.5 py-1 rounded shadow"
            >
              Concluir Linha
            </button>
          )}
          <button
            onClick={() => {
              setCarimboAtivo(null);
              setLinhaEmConstrucao(null);
            }}
            className="ml-1 text-xs bg-amber-900 hover:bg-amber-800 text-amber-200 px-2 py-1 rounded"
          >
            Cancelar
          </button>
        </div>
      )}

      {!sidebarAberta && (
        <button
          onClick={() => setSidebarAberta(true)}
          className="absolute top-4 left-4 z-30 bg-[#16120e]/90 border border-amber-900/60 text-amber-400 p-2.5 rounded-xl shadow-2xl hover:bg-amber-900/40 backdrop-blur-md transition-all flex items-center gap-2 text-xs font-semibold"
        >
          <Menu className="w-5 h-5" /> Abrir Painel
        </button>
      )}

      {/* BARRA LATERAL */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-[#16120e]/95 backdrop-blur-md border-r border-amber-900/40 p-5 flex flex-col z-20 shadow-2xl transition-all duration-300 overflow-y-auto ${
          sidebarAberta ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center border-b border-amber-900/40 pb-3 mb-4">
          <h1 className="text-lg font-bold tracking-wider text-amber-400 uppercase flex items-center gap-2">
            <Scroll className="w-5 h-5 text-amber-500" /> Cartografia
          </h1>
          <button onClick={() => setSidebarAberta(false)} className="text-amber-500/70 hover:text-amber-200 p-1">
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={() => {
              setModoLuvinha(!modoLuvinha);
              setCarimboAtivo(null);
            }}
            className={`py-2 px-2 rounded border text-xs flex items-center justify-center gap-1.5 transition-all ${
              modoLuvinha
                ? "bg-amber-600/40 border-amber-400 text-amber-100 font-bold"
                : "border-amber-950 bg-amber-950/20 text-amber-400/60"
            }`}
          >
            <Hand className="w-4 h-4 text-amber-400" /> Mover Câmera
          </button>

          <button
            onClick={abrirApresentacao}
            className="py-2 px-2 rounded border border-emerald-600/60 bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/40 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <Eye className="w-4 h-4 text-emerald-400" /> Ver Limpo ↗
          </button>
        </div>

        {/* BIBLIOTECA DE ESTRUTURAS */}
        <div className="space-y-4 mb-6">
          <span className="text-xs uppercase font-mono tracking-widest text-amber-600 font-semibold block border-b border-amber-900/20 pb-1">
            Biblioteca de Estruturas
          </span>

          {["Construções", "Geografia & Natureza", "Navegação & Mar", "Infraestrutura & Vias"].map((cat) => (
            <div key={cat} className="space-y-1.5">
              <span className="text-[10px] uppercase font-mono text-amber-500/80 block">{cat}</span>
              <div className="grid grid-cols-1 gap-1.5">
                {CATALOGO_CARIMBOS.filter((c) => c.categoria === cat).map((asset) => (
                  <button
                    key={asset.tipo}
                    onClick={() => {
                      setCarimboAtivo(asset);
                      setModoLuvinha(false);
                      setElementoSelecionado(null);
                      setLinhaSelecionada(null);
                    }}
                    className={`flex items-center gap-3 p-2 rounded border text-xs text-left transition-all ${
                      carimboAtivo?.tipo === asset.tipo
                        ? "bg-amber-600/50 border-amber-400 text-amber-100 font-bold"
                        : "border-amber-900/30 bg-amber-950/30 text-amber-300/80"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" style={{ color: asset.corPadrao }}>
                      <path d={asset.svgPath} />
                    </svg>
                    <span className="truncate">{asset.nome}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* LISTA DE VIAS & MURALHAS */}
        {linhas.length > 0 && (
          <div className="bg-[#1c1712] border border-amber-900/40 p-3 rounded-xl mb-4 space-y-2 relative">
            <span className="text-[10px] uppercase font-mono text-amber-500 block border-b border-amber-900/30 pb-1">
              Vias & Muralhas Criadas
            </span>
            <div className="space-y-1 max-h-36 overflow-y-auto">
              {linhas.map((l) => (
                <div
                  key={l.id}
                  className={`flex justify-between items-center text-xs p-1.5 rounded transition-all cursor-pointer ${
                    linhaSelecionada?.id === l.id ? 'bg-amber-600/40 text-amber-50 font-bold' : 'text-amber-200/80 bg-amber-950/30 hover:bg-amber-900/40'
                  }`}
                  onClick={() => {
                    setElementoSelecionado(null);
                    setLinhaSelecionada(l);
                    setSidebarAberta(true);
                  }}
                >
                  <span className="capitalize truncate w-[170px]">{l.tipo}: {l.label}</span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setElementoSelecionado(null);
                        setLinhaSelecionada(l);
                        setSidebarAberta(true);
                      }}
                      className="text-amber-400 hover:text-amber-200 p-1"
                      title="Editar Via/Muralha"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletarLinha(l.id);
                      }}
                      className="text-red-400 hover:text-red-300 p-1"
                      title="Apagar Via/Muralha"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAINEL DE EDIÇÃO */}
        {(elementoSelecionado || linhaSelecionada) && (
          <div className="bg-[#1c1712] border border-amber-900/60 p-4 rounded-xl space-y-3 animate-fadeIn">
            <div className="flex justify-between items-center border-b border-amber-900/30 pb-2">
              <span className="text-xs font-mono text-amber-400 uppercase flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> {elementoSelecionado ? "Editar Estrutura" : `Editar ${linhaSelecionada?.tipo}`}
              </span>
              <button
                onClick={() => {
                  if (elementoSelecionado) {
                    const novos = elementos.filter((e) => e.id !== elementoSelecionado.id);
                    salvarNoSupabase(novos, linhas);
                  }
                  if (linhaSelecionada) deletarLinha(linhaSelecionada.id);
                  setElementoSelecionado(null);
                  setLinhaSelecionada(null);
                }}
                className="bg-red-950/60 border border-red-800/80 text-red-300 hover:bg-red-900 px-2 py-1 rounded text-xs flex items-center gap-1 transition-all"
                title="Apagar"
              >
                <Trash2 className="w-3.5 h-3.5" /> Apagar
              </button>
            </div>

            <div>
              <label className="text-[10px] text-amber-400/70 block mb-1">Nome no Mapa:</label>
              <input
                type="text"
                value={elementoSelecionado ? elementoSelecionado.label : linhaSelecionada?.label || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  if (elementoSelecionado) {
                    const atualizados = elementos.map((el) => (el.id === elementoSelecionado.id ? { ...el, label: val } : el));
                    setElementoSelecionado({ ...elementoSelecionado, label: val });
                    salvarNoSupabase(atualizados, linhas);
                  } else if (linhaSelecionada) {
                    const updated = { ...linhaSelecionada, label: val };
                    setLinhaSelecionada(updated);
                    const novasLinhas = linhas.map((l) => (l.id === linhaSelecionada.id ? updated : l));
                    salvarNoSupabase(elementos, novasLinhas);
                  }
                }}
                className="w-full bg-[#100d0a] border border-amber-900/60 rounded px-2.5 py-1 text-xs text-amber-100 font-serif"
              />
            </div>

            {elementoSelecionado && (
              <>
                {/* COR DO TEXTO */}
                <div>
                  <label className="text-[10px] text-amber-400/70 block mb-1 flex items-center gap-1">
                    <Type className="w-3 h-3 text-amber-400" /> Cor do Texto:
                  </label>
                  <div className="flex gap-2">
                    {[
                      { hex: "#fbbf24", nome: "Amarelo Ouro" },
                      { hex: "#000000", nome: "Preto Nanquim" },
                      { hex: "#ffffff", nome: "Branco Puro" },
                      { hex: "#dc2626", nome: "Vermelho Imperial" },
                      { hex: "#1e3a8a", nome: "Azul Profundo" },
                    ].map((item) => (
                      <button
                        key={item.hex}
                        title={item.nome}
                        onClick={() => {
                          const atualizados = elementos.map((el) => (el.id === elementoSelecionado.id ? { ...el, corTexto: item.hex } : el));
                          setElementoSelecionado({ ...elementoSelecionado, corTexto: item.hex });
                          salvarNoSupabase(atualizados, linhas);
                        }}
                        className={`w-5 h-5 rounded-full border-2 ${
                          elementoSelecionado.corTexto === item.hex ? "border-amber-400 scale-110 shadow-lg" : "border-amber-900/50"
                        }`}
                        style={{ backgroundColor: item.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* COR DA ILUSTRAÇÃO */}
                <div>
                  <label className="text-[10px] text-amber-400/70 block mb-1 flex items-center gap-1">
                    <Palette className="w-3 h-3" /> Cor da Ilustração:
                  </label>
                  <div className="flex gap-2">
                    {["#451a03", "#78350f", "#1e3a8a", "#14532d", "#581c87", "#27272a", "#dc2626"].map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          const atualizados = elementos.map((el) => (el.id === elementoSelecionado.id ? { ...el, cor: c } : el));
                          setElementoSelecionado({ ...elementoSelecionado, cor: c });
                          salvarNoSupabase(atualizados, linhas);
                        }}
                        className={`w-5 h-5 rounded-full border ${
                          elementoSelecionado.cor === c ? "border-amber-400 scale-110" : "border-transparent"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* TAMANHO & ROTAÇÃO */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-amber-400/70 block mb-1 flex items-center gap-1">
                      <Maximize className="w-3 h-3" /> Tamanho ({(elementoSelecionado.escala || 1).toFixed(1)}x)
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="3.5"
                      step="0.1"
                      value={elementoSelecionado.escala || 1}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        const atualizados = elementos.map((el) => (el.id === elementoSelecionado.id ? { ...el, escala: val } : el));
                        setElementoSelecionado({ ...elementoSelecionado, escala: val });
                        salvarNoSupabase(atualizados, linhas);
                      }}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-amber-400/70 block mb-1 flex items-center gap-1">
                      <RotateCw className="w-3 h-3" /> Rotação ({elementoSelecionado.rotacao || 0}°)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="15"
                      value={elementoSelecionado.rotacao || 0}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        const atualizados = elementos.map((el) => (el.id === elementoSelecionado.id ? { ...el, rotacao: val } : el));
                        setElementoSelecionado({ ...elementoSelecionado, rotacao: val });
                        salvarNoSupabase(atualizados, linhas);
                      }}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>
              </>
            )}

            {/* LORE */}
            <div>
              <label className="text-[10px] text-amber-400/70 block mb-1">Lore / História do Livro:</label>
              <textarea
                rows={3}
                placeholder="História para o livro..."
                value={elementoSelecionado ? elementoSelecionado.lore : linhaSelecionada?.lore || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  if (elementoSelecionado) {
                    const atualizados = elementos.map((el) => (el.id === elementoSelecionado.id ? { ...el, lore: val } : el));
                    setElementoSelecionado({ ...elementoSelecionado, lore: val });
                    salvarNoSupabase(atualizados, linhas);
                  } else if (linhaSelecionada) {
                    const updated = { ...linhaSelecionada, lore: val };
                    setLinhaSelecionada(updated);
                    const novasLinhas = linhas.map((l) => (l.id === linhaSelecionada.id ? updated : l));
                    salvarNoSupabase(elementos, novasLinhas);
                  }
                }}
                className="w-full bg-[#100d0a] border border-amber-900/60 rounded p-2 text-xs text-amber-100 font-serif leading-relaxed resize-none"
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-amber-900/40">
          <button
            onClick={() => {
              salvarNoSupabase(elementos, linhas);
              alert("Projeto Sincronizado e Salvo na Nuvem!");
            }}
            className="w-full bg-amber-700 hover:bg-amber-600 text-amber-950 font-semibold py-2 rounded flex items-center justify-center gap-2 text-xs transition-all"
          >
            <Save className="w-4 h-4" /> Salvar Projeto
          </button>
        </div>
      </div>

      {/* CANVAS DO MAPA */}
      <div className="w-full h-full absolute inset-0 bg-[#090705]">
        <Stage
          width={dimensions.width}
          height={dimensions.height}
          ref={stageRef}
          onWheel={handleWheel}
          onClick={handleStageClick}
          draggable={modoLuvinha}
          onDragStart={() => setIsDraggingCanvas(true)}
          onDragEnd={(e) => {
            setIsDraggingCanvas(false);
            if (e.target === stageRef.current) setPosition({ x: e.target.x(), y: e.target.y() });
          }}
          x={position.x}
          y={position.y}
          scaleX={scale}
          scaleY={scale}
        >
          <Layer>
            {image && <KonvaImage image={image} name="imagem-bg" />}

            {/* LINHAS CONECTADAS */}
            {linhas.map((l) => {
              const isSelected = linhaSelecionada?.id === l.id;
              return (
                <Group key={l.id}>
                  <Line
                    points={l.points}
                    stroke={l.tipo === "trilhos" ? "#1c1917" : "#3f3f46"}
                    strokeWidth={l.tipo === "trilhos" ? 5 : 9}
                    dash={l.tipo === "trilhos" ? [8, 6] : [12, 4]}
                    onClick={() => {
                      if (!modoLuvinha) {
                        setLinhaSelecionada(l);
                        setElementoSelecionado(null);
                        setSidebarAberta(true);
                      }
                    }}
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
                    onClick={() => {
                      if (!modoLuvinha) {
                        setLinhaSelecionada(l);
                        setElementoSelecionado(null);
                        setSidebarAberta(true);
                      }
                    }}
                  />
                  {isSelected &&
                    l.points.map((_, index) => {
                      if (index % 2 === 0) {
                        const px = l.points[index];
                        const py = l.points[index + 1];
                        const nodeIndex = index / 2;
                        return (
                          <Circle
                            key={index}
                            x={px}
                            y={py}
                            radius={8}
                            fill="#22c55e"
                            stroke="#1c1917"
                            strokeWidth={1.5}
                            draggable={!modoLuvinha}
                            onDragEnd={(e) => handleLineNodeDragEnd(l.id, nodeIndex, e)}
                          />
                        );
                      }
                      return null;
                    })}
                </Group>
              );
            })}

            {/* LINHA EM CONSTRUÇÃO */}
            {linhaEmConstrucao && (
              <Group>
                <Line
                  points={linhaEmConstrucao.points}
                  stroke="#d97706"
                  strokeWidth={5}
                  dash={[6, 4]}
                />
                {linhaEmConstrucao.points.map((_, index) => {
                  if (index % 2 === 0) {
                    return (
                      <Circle
                        key={`c_${index}`}
                        x={linhaEmConstrucao.points[index]}
                        y={linhaEmConstrucao.points[index + 1]}
                        radius={6}
                        fill="#16a34a"
                        stroke="#1c1917"
                        strokeWidth={1.5}
                      />
                    );
                  }
                  return null;
                })}
              </Group>
            )}

            {/* ESTRUTURAS INDIVIDUAIS */}
            {elementos.map((el) => {
              const info = CATALOGO_CARIMBOS.find((c) => c.tipo === el.tipo);
              const path = info?.svgPath || DESENHOS_SVG.castelo;

              return (
                <Group
                  key={el.id}
                  x={el.x}
                  y={el.y}
                  scaleX={el.escala || 1}
                  scaleY={el.escala || 1}
                  rotation={el.rotacao || 0}
                  draggable={!modoLuvinha && !carimboAtivo}
                  onDragEnd={(e) => {
                    const novos = elementos.map((item) =>
                      item.id === el.id ? { ...item, x: e.target.x(), y: e.target.y() } : item
                    );
                    salvarNoSupabase(novos, linhas);
                  }}
                  onClick={() => {
                    if (!modoLuvinha) {
                      setElementoSelecionado(el);
                      setLinhaSelecionada(null);
                      setSidebarAberta(true);
                    }
                  }}
                >
                  <Path data={path} fill={el.cor} stroke="#1c1917" strokeWidth={1} scaleX={1.5} scaleY={1.5} x={0} y={0} />
                  {!modoLuvinha && (
                    <Path
                      data={DESENHOS_SVG.pencil_ico}
                      fill="#fbbf24"
                      stroke="#000"
                      strokeWidth={0.5}
                      scaleX={0.7}
                      scaleY={0.7}
                      x={28}
                      y={4}
                    />
                  )}
                  <Text
                    text={el.label}
                    fontSize={16}
                    fontFamily="serif"
                    fontStyle="bold"
                    fill={el.corTexto || "#fbbf24"}
                    stroke="#000"
                    strokeWidth={1.2}
                    x={modoLuvinha ? 28 : 44}
                    y={8}
                  />
                </Group>
              );
            })}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}