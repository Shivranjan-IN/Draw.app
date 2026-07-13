import axios from "axios";
import { HTTP_BACKEND } from "@/config";

export type Tool = "circle" | "rect" | "pencil" | "arrow" | "text" | "eraser" | "hand";

export type Shape =
  | { type: "rect"; x: number; y: number; width: number; height: number; color: string; lineWidth: number }
  | { type: "circle"; x: number; y: number; radius: number; color: string; lineWidth: number }
  | { type: "pencil"; points: { x: number; y: number }[]; color: string; lineWidth: number }
  | { type: "arrow"; x1: number; y1: number; x2: number; y2: number; color: string; lineWidth: number }
  | { type: "text"; x: number; y: number; text: string; color: string; fontSize: number };

export interface DrawController {
  setTool: (tool: Tool) => void;
  setColor: (color: string) => void;
  setLineWidth: (width: number) => void;
  setZoom: (zoomVal: number) => void;
  resetPanZoom: () => void;
  redraw: () => void;
  destroy: () => void;
}

export async function initDraw(
  canvas: HTMLCanvasElement,
  roomId: string,
  socket: WebSocket,
  initialConfig: {
    tool: Tool;
    color: string;
    lineWidth: number;
    onZoomChange?: (zoom: number) => void;
  }
): Promise<DrawController> {
  const existingShape: Shape[] = await getExistingShape(roomId);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      setTool: () => {},
      setColor: () => {},
      setLineWidth: () => {},
      setZoom: () => {},
      resetPanZoom: () => {},
      redraw: () => {},
      destroy: () => {},
    };
  }

  // Active configurations (mutable variables updated via controller)
  let selectedTool = initialConfig.tool;
  let strokeColor = initialConfig.color;
  let lineWidth = initialConfig.lineWidth;

  // Infinite board offset and scale
  let panX = 0;
  let panY = 0;
  let zoom = 1;

  // Panning interaction state
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;
  let startPanX = 0;
  let startPanY = 0;

  // Drawing interaction state
  let clicked = false;
  let startX = 0;
  let startY = 0;
  let pencilPoints: { x: number; y: number }[] = [];

  // Key tracking
  let spacePressed = false;

  // Text overlay input element ref
  let textInput: HTMLTextAreaElement | null = null;

  // Auto-scroll loop states
  let autoScrollTimer: number | null = null;

  // Setup WS listener for sync
  const onSocketMessage = (event: MessageEvent) => {
    try {
      const message = JSON.parse(event.data);
      if (message.type === "chat") {
        const shape = message.message;
        if (shape) {
          if (shape.type === "erase") {
            const target = shape.shape;
            const idx = existingShape.findIndex(
              (s) => JSON.stringify(s) === JSON.stringify(target)
            );
            if (idx !== -1) {
              existingShape.splice(idx, 1);
            }
          } else {
            existingShape.push(shape);
          }
          clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
        }
      }
    } catch (err) {
      console.error("[WS] Parse error:", err);
    }
  };
  socket.addEventListener("message", onSocketMessage);

  // Coordinate Conversion Helpers
  const getScreenPoint = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    return {
      screenX: e.clientX - rect.left,
      screenY: e.clientY - rect.top,
    };
  };

  const screenToWorld = (screenX: number, screenY: number, px: number, py: number, z: number) => {
    return {
      x: (screenX - px) / z,
      y: (screenY - py) / z,
    };
  };

  const worldToScreen = (worldX: number, worldY: number, px: number, py: number, z: number) => {
    return {
      x: worldX * z + px,
      y: worldY * z + py,
    };
  };

  const sendShape = (shape: Shape) => {
    existingShape.push(shape);
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: "chat",
          message: JSON.stringify(shape),
          roomId,
        })
      );
    }
    clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
  };

  // Erase Shape Under Mouse Coord
  const eraseAt = (worldX: number, worldY: number) => {
    const idx = existingShape.findIndex((shape) => isPointInShape(worldX, worldY, shape));
    if (idx !== -1) {
      const removed = existingShape.splice(idx, 1)[0];
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(
          JSON.stringify({
            type: "chat",
            message: JSON.stringify({ type: "erase", shape: removed }),
            roomId,
          })
        );
      }
      clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
    }
  };

  // Multi-line Text Area Overlay with autosize
  const placeTextInput = (worldX: number, worldY: number) => {
    // If a text input already exists, commit it first
    if (textInput) {
      const prev = textInput;
      textInput = null;
      const text = prev.value.trim();
      if (text) {
        const wx = parseFloat(prev.dataset.worldX || "0");
        const wy = parseFloat(prev.dataset.worldY || "0");
        const shape: Shape = {
          type: "text",
          x: wx,
          y: wy,
          text,
          color: prev.style.color || strokeColor,
          fontSize: 18,
        };
        sendShape(shape);
      }
      prev.remove();
    }

    const screenPos = worldToScreen(worldX, worldY, panX, panY, zoom);
    const rect = canvas.getBoundingClientRect();

    const textarea = document.createElement("textarea");
    textarea.dataset.worldX = String(worldX);
    textarea.dataset.worldY = String(worldY);
    textarea.style.position = "fixed";
    textarea.style.left = `${rect.left + screenPos.x}px`;
    textarea.style.top = `${rect.top + screenPos.y - 10}px`;
    textarea.style.background = "rgba(0,0,0,0.5)";
    textarea.style.border = "2px dashed rgba(100,160,255,0.6)";
    textarea.style.borderRadius = "4px";
    textarea.style.color = strokeColor;
    textarea.style.fontSize = `${Math.max(14, 18 * zoom)}px`;
    textarea.style.fontFamily = "system-ui, sans-serif";
    textarea.style.outline = "none";
    textarea.style.zIndex = "99999";
    textarea.style.resize = "none";
    textarea.style.overflow = "hidden";
    textarea.style.padding = "4px 6px";
    textarea.style.margin = "0px";
    textarea.style.minWidth = "150px";
    textarea.style.minHeight = `${Math.max(24, 28 * zoom)}px`;
    textarea.style.width = "200px";
    textarea.style.lineHeight = "1.4";
    textarea.style.boxSizing = "border-box";
    textarea.placeholder = "Type here...";

    document.body.appendChild(textarea);
    textInput = textarea;

    // Prevent clicks inside the textarea from bubbling to the canvas
    textarea.addEventListener("mousedown", (e) => {
      e.stopPropagation();
    });

    // Delay focus so the canvas mousedown event finishes first
    requestAnimationFrame(() => {
      textarea.focus();
    });

    const autoResize = () => {
      // Temporarily shrink to measure true scroll dimensions
      textarea.style.height = "auto";
      textarea.style.height = `${Math.max(28, textarea.scrollHeight)}px`;
      textarea.style.width = `${Math.max(200, textarea.scrollWidth + 16)}px`;
    };
    textarea.addEventListener("input", autoResize);

    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      const text = textarea.value.trim();
      if (text) {
        const shape: Shape = {
          type: "text",
          x: worldX,
          y: worldY,
          text,
          color: strokeColor,
          fontSize: 18,
        };
        sendShape(shape);
      }
      textarea.remove();
      if (textInput === textarea) {
        textInput = null;
      }
    };

    textarea.addEventListener("keydown", (e) => {
      // Stop event propagation so tool hotkeys don't fire
      e.stopPropagation();

      if (e.key === "Escape") {
        committed = true;
        textarea.remove();
        if (textInput === textarea) {
          textInput = null;
        }
        clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
        return;
      }
      // Ctrl+Enter or Cmd+Enter to commit
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        commit();
        return;
      }
      // Plain Enter inserts a newline (default textarea behavior)
    });

    // Use a small delay on blur to avoid premature commits from focus race
    textarea.addEventListener("blur", () => {
      setTimeout(() => {
        // Only commit if the textarea is still in the DOM and not already committed
        if (!committed && document.body.contains(textarea)) {
          commit();
        }
      }, 150);
    });
  };

  // Auto-scroll loop when drawing close to border
  const stopAutoScroll = () => {
    if (autoScrollTimer !== null) {
      clearInterval(autoScrollTimer);
      autoScrollTimer = null;
    }
  };

  const handleAutoScroll = (screenX: number, screenY: number) => {
    stopAutoScroll();
    if (!clicked) return;

    const threshold = 40;
    const speed = 8;
    let dx = 0;
    let dy = 0;

    if (screenX < threshold) dx = speed;
    else if (screenX > canvas.width - threshold) dx = -speed;

    if (screenY < threshold) dy = speed;
    else if (screenY > canvas.height - threshold) dy = -speed;

    if (dx !== 0 || dy !== 0) {
      autoScrollTimer = window.setInterval(() => {
        panX += dx;
        panY += dy;

        const worldPos = screenToWorld(screenX, screenY, panX, panY, zoom);

        if (selectedTool === "pencil") {
          pencilPoints.push(worldPos);
        }

        clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);

        // Draw live preview of shape in animation frame
        ctx.save();
        ctx.translate(panX, panY);
        ctx.scale(zoom, zoom);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (selectedTool === "rect") {
          ctx.strokeRect(startX, startY, worldPos.x - startX, worldPos.y - startY);
        } else if (selectedTool === "circle") {
          const radius = Math.sqrt(Math.pow(worldPos.x - startX, 2) + Math.pow(worldPos.y - startY, 2));
          ctx.beginPath();
          ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
          ctx.stroke();
        } else if (selectedTool === "pencil") {
          ctx.beginPath();
          if (pencilPoints.length > 0) {
            ctx.moveTo(pencilPoints[0].x, pencilPoints[0].y);
            pencilPoints.forEach((p) => ctx.lineTo(p.x, p.y));
          }
          ctx.stroke();
        } else if (selectedTool === "arrow") {
          drawArrow(ctx, startX, startY, worldPos.x, worldPos.y, strokeColor, lineWidth);
        }
        ctx.restore();
      }, 16);
    }
  };

  // Event Handlers
  const onMouseDown = (e: MouseEvent) => {
    const { screenX, screenY } = getScreenPoint(e);
    const { x, y } = screenToWorld(screenX, screenY, panX, panY, zoom);

    // Pan with middle click, right click, space+left drag, or Hand tool
    if (e.button === 1 || e.button === 2 || spacePressed || selectedTool === "hand") {
      isPanning = true;
      panStartX = screenX;
      panStartY = screenY;
      startPanX = panX;
      startPanY = panY;
      canvas.style.cursor = "grabbing";
      if (e.button === 2) {
        e.preventDefault();
      }
      return;
    }

    if (selectedTool === "eraser") {
      eraseAt(x, y);
      return;
    }
    if (selectedTool === "text") {
      placeTextInput(x, y);
      return;
    }

    clicked = true;
    startX = x;
    startY = y;
    if (selectedTool === "pencil") {
      pencilPoints = [{ x, y }];
    }
  };

  const onMouseMove = (e: MouseEvent) => {
    const { screenX, screenY } = getScreenPoint(e);
    const { x, y } = screenToWorld(screenX, screenY, panX, panY, zoom);

    if (isPanning) {
      panX = startPanX + (screenX - panStartX);
      panY = startPanY + (screenY - panStartY);
      clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
      return;
    }

    if (!clicked) return;

    // Check edge auto scroll when dragging
    handleAutoScroll(screenX, screenY);

    clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);

    // Draw drag preview
    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (selectedTool === "rect") {
      ctx.strokeRect(startX, startY, x - startX, y - startY);
    } else if (selectedTool === "circle") {
      const radius = Math.sqrt(Math.pow(x - startX, 2) + Math.pow(y - startY, 2));
      ctx.beginPath();
      ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
      ctx.stroke();
    } else if (selectedTool === "pencil") {
      pencilPoints.push({ x, y });
      ctx.beginPath();
      if (pencilPoints.length > 0) {
        ctx.moveTo(pencilPoints[0].x, pencilPoints[0].y);
        pencilPoints.forEach((p) => ctx.lineTo(p.x, p.y));
      }
      ctx.stroke();
    } else if (selectedTool === "arrow") {
      drawArrow(ctx, startX, startY, x, y, strokeColor, lineWidth);
    }
    ctx.restore();
  };

  const onMouseUp = (e: MouseEvent) => {
    stopAutoScroll();

    if (isPanning) {
      isPanning = false;
      canvas.style.cursor = spacePressed ? "grab" : selectedTool === "text" ? "text" : "crosshair";
      return;
    }

    if (!clicked) return;
    clicked = false;
    const { screenX, screenY } = getScreenPoint(e);
    const { x, y } = screenToWorld(screenX, screenY, panX, panY, zoom);

    if (selectedTool === "rect") {
      const shape: Shape = {
        type: "rect",
        x: startX,
        y: startY,
        width: x - startX,
        height: y - startY,
        color: strokeColor,
        lineWidth,
      };
      sendShape(shape);
    } else if (selectedTool === "circle") {
      const radius = Math.sqrt(Math.pow(x - startX, 2) + Math.pow(y - startY, 2));
      const shape: Shape = { type: "circle", x: startX, y: startY, radius, color: strokeColor, lineWidth };
      sendShape(shape);
    } else if (selectedTool === "pencil") {
      pencilPoints.push({ x, y });
      if (pencilPoints.length > 1) {
        const shape: Shape = { type: "pencil", points: [...pencilPoints], color: strokeColor, lineWidth };
        sendShape(shape);
      }
      pencilPoints = [];
    } else if (selectedTool === "arrow") {
      const shape: Shape = { type: "arrow", x1: startX, y1: startY, x2: x, y2: y, color: strokeColor, lineWidth };
      sendShape(shape);
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;

    if (e.ctrlKey || e.metaKey) {
      // Zoom relative to cursor
      const zoomFactor = 1.1;
      const direction = e.deltaY < 0 ? 1 : -1;
      const oldZoom = zoom;
      let newZoom = direction > 0 ? zoom * zoomFactor : zoom / zoomFactor;
      newZoom = Math.min(10, Math.max(0.15, newZoom));

      panX = screenX - ((screenX - panX) / oldZoom) * newZoom;
      panY = screenY - ((screenY - panY) / oldZoom) * newZoom;
      zoom = newZoom;

      clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
      if (initialConfig.onZoomChange) {
        initialConfig.onZoomChange(zoom);
      }
    } else {
      // Standard panning with scroll wheel / trackpad
      if (e.shiftKey) {
        panX -= e.deltaY;
      } else {
        panX -= e.deltaX;
        panY -= e.deltaY;
      }
      clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "TEXTAREA") {
      return;
    }
    if (e.code === "Space") {
      spacePressed = true;
      canvas.style.cursor = "grab";
      e.preventDefault();
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (e.code === "Space") {
      spacePressed = false;
      canvas.style.cursor = selectedTool === "text" ? "text" : "crosshair";
    }
  };

  const onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  canvas.addEventListener("mousedown", onMouseDown);
  canvas.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("mouseup", onMouseUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("contextmenu", onContextMenu);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  // Initial draw
  clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);

  return {
    setTool(tool: Tool) {
      selectedTool = tool;
      if (textInput && tool !== "text") {
        textInput.remove();
        textInput = null;
      }
      canvas.style.cursor = tool === "hand" ? "grab" : tool === "text" ? "text" : "crosshair";
    },
    setColor(color: string) {
      strokeColor = color;
      if (textInput) {
        textInput.style.color = color;
      }
    },
    setLineWidth(width: number) {
      lineWidth = width;
    },
    setZoom(newZoom: number) {
      const oldZoom = zoom;
      zoom = Math.min(10, Math.max(0.15, newZoom));
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      panX = centerX - ((centerX - panX) / oldZoom) * zoom;
      panY = centerY - ((centerY - panY) / oldZoom) * zoom;

      clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
      if (initialConfig.onZoomChange) {
        initialConfig.onZoomChange(zoom);
      }
    },
    resetPanZoom() {
      panX = 0;
      panY = 0;
      zoom = 1;
      clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
      if (initialConfig.onZoomChange) {
        initialConfig.onZoomChange(zoom);
      }
    },
    redraw() {
      clearCanvas(existingShape, canvas, ctx, panX, panY, zoom);
    },
    destroy() {
      socket.removeEventListener("message", onSocketMessage);
      canvas.removeEventListener("mousedown", onMouseDown);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseup", onMouseUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      stopAutoScroll();
      if (textInput) {
        textInput.remove();
        textInput = null;
      }
    },
  };
}

// ── DOTTED GRID DRAWING HELPER ──
function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  panX: number,
  panY: number,
  zoom: number
) {
  const gridSize = 40;

  // View bounds in world coordinate system
  const worldLeft = -panX / zoom;
  const worldTop = -panY / zoom;
  const worldRight = (width - panX) / zoom;
  const worldBottom = (height - panY) / zoom;

  const startX = Math.floor(worldLeft / gridSize) * gridSize;
  const startY = Math.floor(worldTop / gridSize) * gridSize;

  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  const dotSize = Math.max(0.8, 1.2 / zoom);

  for (let x = startX; x <= worldRight; x += gridSize) {
    for (let y = startY; y <= worldBottom; y += gridSize) {
      ctx.beginPath();
      ctx.arc(x, y, dotSize, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}

// ── ARROW DRAWING HELPER ──
function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lw: number
) {
  const headLen = 18;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

// ── HIT TEST ──
function isPointInShape(px: number, py: number, shape: Shape): boolean {
  const MARGIN = 8;
  if (shape.type === "rect") {
    return (
      px >= Math.min(shape.x, shape.x + shape.width) - MARGIN &&
      px <= Math.max(shape.x, shape.x + shape.width) + MARGIN &&
      py >= Math.min(shape.y, shape.y + shape.height) - MARGIN &&
      py <= Math.max(shape.y, shape.y + shape.height) + MARGIN
    );
  }
  if (shape.type === "circle") {
    const dist = Math.sqrt(Math.pow(px - shape.x, 2) + Math.pow(py - shape.y, 2));
    return Math.abs(dist - shape.radius) < MARGIN + 4;
  }
  if (shape.type === "pencil") {
    return shape.points.some((p) => Math.abs(p.x - px) < MARGIN && Math.abs(p.y - py) < MARGIN);
  }
  if (shape.type === "arrow") {
    const distToLine = pointToSegmentDistance(px, py, shape.x1, shape.y1, shape.x2, shape.y2);
    return distToLine < MARGIN;
  }
  if (shape.type === "text") {
    return Math.abs(px - shape.x) < 80 && Math.abs(py - shape.y) < 25;
  }
  return false;
}

function pointToSegmentDistance(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.sqrt(Math.pow(px - x1, 2) + Math.pow(py - y1, 2));
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.sqrt(Math.pow(px - (x1 + t * dx), 2) + Math.pow(py - (y1 + t * dy), 2));
}

// ── CANVAS RENDERER (pure solid black background) ──
export function clearCanvas(
  existingShape: Shape[],
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  panX: number,
  panY: number,
  zoom: number
) {
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Black Blackboard color (#000000)
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Apply Panning and Zooming Matrix
  ctx.translate(panX, panY);
  ctx.scale(zoom, zoom);

  // Render Dot Grid
  drawGrid(ctx, canvas.width, canvas.height, panX, panY, zoom);

  existingShape.forEach((shape) => {
    if ((shape as any).type === "erase") return;

    ctx.strokeStyle = shape.color || "#ffffff";
    ctx.fillStyle = shape.color || "#ffffff";
    ctx.lineWidth = (shape as any).lineWidth || 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (shape.type === "rect") {
      ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    } else if (shape.type === "circle") {
      ctx.beginPath();
      ctx.arc(shape.x, shape.y, shape.radius, 0, 2 * Math.PI);
      ctx.stroke();
    } else if (shape.type === "pencil") {
      if (shape.points.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(shape.points[0].x, shape.points[0].y);
      shape.points.forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    } else if (shape.type === "arrow") {
      drawArrow(ctx, shape.x1, shape.y1, shape.x2, shape.y2, shape.color, shape.lineWidth);
    } else if (shape.type === "text") {
      ctx.font = `${shape.fontSize || 18}px Inter, sans-serif`;
      ctx.fillStyle = shape.color;

      const lines = shape.text.split("\n");
      const lineHeight = (shape.fontSize || 18) * 1.3;
      lines.forEach((line, index) => {
        ctx.fillText(line, shape.x, shape.y + index * lineHeight);
      });
    }
  });

  ctx.restore();
}

// ── GET EXISTING SHAPES ──
async function getExistingShape(roomId: string): Promise<Shape[]> {
  try {
    const res = await axios.get(`${HTTP_BACKEND}/chat/${roomId}`);
    const messages = res.data.messages;
    const shapes: Shape[] = [];

    messages.forEach((x: { message: string }) => {
      try {
        const data = JSON.parse(x.message);
        if (data.type === "erase") {
          const target = data.shape;
          const idx = shapes.findIndex((s) => JSON.stringify(s) === JSON.stringify(target));
          if (idx !== -1) {
            shapes.splice(idx, 1);
          }
        } else {
          shapes.push(data);
        }
      } catch {
        // Skip bad records
      }
    });

    return shapes;
  } catch {
    return [];
  }
}
