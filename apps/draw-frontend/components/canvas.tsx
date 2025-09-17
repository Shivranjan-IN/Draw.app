import { initDraw } from "@/draw"
import { Square, Circle, Pencil, ArrowRight, Type, Eraser } from "lucide-react";
import { useEffect, useRef, useState } from "react"
import { IconButton } from "./IconButton";

// Extend tool types
export type Tool = "circle" | "rect" | "pencil" | "arrow" | "text" | "eraser";

export function Canvas({
  roomId,
  socket
}: {
  socket: WebSocket;
  roomId: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [selectedTool, setSelectedTool] = useState<Tool>("circle")

  useEffect(() => {
    if (canvasRef.current) {
      initDraw(canvasRef.current, roomId, socket)
    }
  }, [canvasRef, roomId, socket])

  return (
    <div className="relative">
      {/* Toolbar */}
      <ToolBar selectedTool={selectedTool} setSelectedTool={setSelectedTool} />

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={2000}
        height={2000}
        className="border"
      />
    </div>
  );
}

// Toolbar function
function ToolBar({
  selectedTool,
  setSelectedTool
}: {
  selectedTool: Tool;
  setSelectedTool: (s: Tool) => void;
}) {
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 
                    flex gap-2 bg-neutral-900 text-white 
                    rounded-xl px-3 py-2 shadow-lg">
      <IconButton 
        onClick={() => setSelectedTool("rect")} 
        active={selectedTool === "rect"} 
        icon={Square} 
      />
      <IconButton 
        onClick={() => setSelectedTool("circle")} 
        active={selectedTool === "circle"} 
        icon={Circle} 
      />
      <IconButton 
        onClick={() => setSelectedTool("pencil")} 
        active={selectedTool === "pencil"} 
        icon={Pencil} 
      />
      <IconButton  
        onClick={() => setSelectedTool("arrow")} 
        active={selectedTool === "arrow"} 
        icon={ArrowRight} 
      />
      <IconButton 
        onClick={() => setSelectedTool("text")} 
        active={selectedTool === "text"} 
        icon={Type} 
      />
      <IconButton 
        onClick={() => setSelectedTool("eraser")} 
        active={selectedTool === "eraser"} 
        icon={Eraser} 
      />
    </div>
  )
}
