"use client";

import { initDraw } from "@/draw";
import type { Tool, DrawController } from "@/draw";
import {
  Square,
  Circle,
  Pencil,
  ArrowRight,
  Type,
  Eraser,
  Hand,
  Minus,
  Plus,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";
import { IconButton } from "./IconButton";

const PALETTE = [
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
  "#f8fafc",
];

export function Canvas({
  roomId,
  socket,
}: {
  socket: WebSocket;
  roomId: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<DrawController | null>(null);

  const [selectedTool, setSelectedTool] = useState<Tool>("rect");
  const [strokeColor, setStrokeColor] = useState("#ffffff");
  const [lineWidth, setLineWidth] = useState(2);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [dimensions, setDimensions] = useState({ width: 1920, height: 1080 });

  // Handle window resizing
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Set up Keyboard Hotkeys for switching tools
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key events if the user is typing in a text area or input
      if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
        return;
      }

      switch (e.key.toLowerCase()) {
        case "r":
          setSelectedTool("rect");
          break;
        case "c":
          setSelectedTool("circle");
          break;
        case "p":
          setSelectedTool("pencil");
          break;
        case "a":
          setSelectedTool("arrow");
          break;
        case "t":
          setSelectedTool("text");
          break;
        case "e":
          setSelectedTool("eraser");
          break;
        case "h":
        case "v":
          setSelectedTool("hand");
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Initialize drawing engine once on mount or when roomId/socket changes
  useEffect(() => {
    if (!canvasRef.current) return;

    let active = true;
    let controller: DrawController | null = null;

    initDraw(canvasRef.current, roomId, socket, {
      tool: selectedTool,
      color: strokeColor,
      lineWidth: lineWidth,
      onZoomChange: (newZoom) => {
        if (active) {
          setZoomLevel(newZoom);
        }
      },
    }).then((ctrl) => {
      if (active) {
        controller = ctrl;
        controllerRef.current = ctrl;
      } else {
        ctrl.destroy();
      }
    });

    return () => {
      active = false;
      if (controller) {
        controller.destroy();
      }
      controllerRef.current = null;
    };
  }, [canvasRef, roomId, socket]);

  // Synchronize state changes to the controller without rebuilding event listeners
  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.setTool(selectedTool);
    }
  }, [selectedTool]);

  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.setColor(strokeColor);
    }
  }, [strokeColor]);

  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.setLineWidth(lineWidth);
    }
  }, [lineWidth]);

  // Redraw when dimensions change (so canvas doesn't clear blank)
  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.redraw();
    }
  }, [dimensions]);

  const decreaseWidth = useCallback(() => setLineWidth((w) => Math.max(1, w - 1)), []);
  const increaseWidth = useCallback(() => setLineWidth((w) => Math.min(20, w + 1)), []);

  // Zoom manipulation handlers
  const handleZoomIn = () => {
    if (controllerRef.current) {
      controllerRef.current.setZoom(zoomLevel * 1.25);
    }
  };

  const handleZoomOut = () => {
    if (controllerRef.current) {
      controllerRef.current.setZoom(zoomLevel / 1.25);
    }
  };

  const handleResetZoom = () => {
    if (controllerRef.current) {
      controllerRef.current.resetPanZoom();
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black select-none">
      {/* Toolbar */}
      <ToolBar
        selectedTool={selectedTool}
        setSelectedTool={setSelectedTool}
        strokeColor={strokeColor}
        setStrokeColor={setStrokeColor}
        lineWidth={lineWidth}
        increaseWidth={increaseWidth}
        decreaseWidth={decreaseWidth}
      />

      {/* Floating Zoom & Pan Control Panel */}
      <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-neutral-900/95 backdrop-blur text-white rounded-2xl p-1.5 shadow-2xl border border-neutral-800">
        <button
          onClick={handleZoomOut}
          className="p-2.5 rounded-xl hover:bg-neutral-800 text-neutral-400 hover:text-white transition-all"
          title="Zoom Out"
        >
          <ZoomOut size={16} />
        </button>
        
        <button
          onClick={handleResetZoom}
          className="px-3 py-1.5 rounded-xl hover:bg-neutral-800 text-xs font-mono font-medium hover:text-white transition-all text-neutral-300 min-w-[55px] text-center"
          title="Reset Zoom & Pan"
        >
          {Math.round(zoomLevel * 100)}%
        </button>

        <button
          onClick={handleZoomIn}
          className="p-2.5 rounded-xl hover:bg-neutral-800 text-neutral-400 hover:text-white transition-all"
          title="Zoom In"
        >
          <ZoomIn size={16} />
        </button>

        <div className="w-px bg-neutral-800 h-6 mx-0.5" />

        <button
          onClick={handleResetZoom}
          className="p-2.5 rounded-xl hover:bg-neutral-800 text-neutral-400 hover:text-white transition-all"
          title="Reset Origin"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      {/* Main Drawing Canvas */}
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block"
      />
    </div>
  );
}

// ── TOOLBAR ──
function ToolBar({
  selectedTool,
  setSelectedTool,
  strokeColor,
  setStrokeColor,
  lineWidth,
  increaseWidth,
  decreaseWidth,
}: {
  selectedTool: Tool;
  setSelectedTool: (s: Tool) => void;
  strokeColor: string;
  setStrokeColor: (c: string) => void;
  lineWidth: number;
  increaseWidth: () => void;
  decreaseWidth: () => void;
}) {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 items-center">
      {/* Tool buttons */}
      <div
        className="flex gap-1 bg-neutral-900/95 backdrop-blur text-white
                      rounded-2xl px-3 py-2 shadow-2xl border border-neutral-800"
      >
        <IconButton onClick={() => setSelectedTool("hand")} active={selectedTool === "hand"} icon={Hand} title="Pan / Grab (H)" />
        <div className="w-px bg-neutral-800 mx-1" />
        <IconButton onClick={() => setSelectedTool("rect")} active={selectedTool === "rect"} icon={Square} title="Rectangle (R)" />
        <IconButton onClick={() => setSelectedTool("circle")} active={selectedTool === "circle"} icon={Circle} title="Circle (C)" />
        <IconButton onClick={() => setSelectedTool("pencil")} active={selectedTool === "pencil"} icon={Pencil} title="Pencil (P)" />
        <IconButton onClick={() => setSelectedTool("arrow")} active={selectedTool === "arrow"} icon={ArrowRight} title="Arrow (A)" />
        <IconButton onClick={() => setSelectedTool("text")} active={selectedTool === "text"} icon={Type} title="Text (T)" />
        <div className="w-px bg-neutral-800 mx-1" />
        <IconButton onClick={() => setSelectedTool("eraser")} active={selectedTool === "eraser"} icon={Eraser} title="Eraser (E)" />
      </div>

      {/* Color palette + line width */}
      <div
        className="flex items-center gap-2 bg-neutral-900/95 backdrop-blur
                      rounded-2xl px-3 py-2 shadow-2xl border border-neutral-800"
      >
        {/* Color swatches */}
        <div className="flex gap-1.5 items-center">
          {PALETTE.map((color) => (
            <button
              key={color}
              onClick={() => setStrokeColor(color)}
              className="w-6 h-6 rounded-full border-2 transition-all hover:scale-110 hover:shadow-lg"
              style={{
                backgroundColor: color,
                borderColor: strokeColor === color ? "#3b82f6" : "transparent",
                boxShadow: strokeColor === color ? `0 0 0 2px rgba(59, 130, 246, 0.4)` : undefined,
              }}
              title={color}
            />
          ))}
          {/* Custom color input */}
          <label className="w-6 h-6 rounded-full border-2 border-neutral-700 overflow-hidden cursor-pointer hover:scale-110 transition-all hover:shadow-lg"
            title="Custom color"
            style={{ background: "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)" }}>
            <input
              type="color"
              className="opacity-0 w-0 h-0 absolute"
              value={strokeColor}
              onChange={(e) => setStrokeColor(e.target.value)}
            />
          </label>
        </div>

        <div className="w-px bg-neutral-800 h-6" />

        {/* Line width */}
        <div className="flex items-center gap-1 text-white text-sm">
          <button onClick={decreaseWidth} className="p-1 rounded hover:bg-neutral-800 transition">
            <Minus size={14} />
          </button>
          <span className="w-5 text-center text-xs font-mono font-medium">{lineWidth}</span>
          <button onClick={increaseWidth} className="p-1 rounded hover:bg-neutral-800 transition">
            <Plus size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
