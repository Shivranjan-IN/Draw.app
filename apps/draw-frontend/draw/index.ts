import axios from "axios";
import { HTTP_BACKEND } from "@/config";

type Shape =
  | {
      type: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
    }
  | {
      type: "circle";
      x: number;
      y: number;
      radius: number;
    };

export async function initDraw(
  canvas: HTMLCanvasElement,
  roomId: string,
  socket: WebSocket
) {
  // get existing shapes from backend
  const existingShape: Shape[] = await getExistingShape(roomId);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // handle incoming socket messages
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);

  if (message.type === "chat") {
  existingShape.push(message.message); // direct object use
  clearCanvas(existingShape, canvas, ctx);
}
  };

  // draw initial shapes
  clearCanvas(existingShape, canvas, ctx);

  let clicked = false;
  let startX = 0;
  let startY = 0;

  // mouse down
  canvas.addEventListener("mousedown", (e) => {
    clicked = true;
    const rect = canvas.getBoundingClientRect();
    startX = e.clientX - rect.left;
    startY = e.clientY - rect.top;
  });

  // mouse up
  canvas.addEventListener("mouseup", (e) => {
    clicked = false;
    const rect = canvas.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    const width = endX - startX;
    const height = endY - startY;

    const shape: Shape = {
      type: "rect",
      x: startX,
      y: startY,
      height,
      width,
    };

    existingShape.push(shape);

    // send shape to backend via socket
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          type: "chat",
          message: JSON.stringify(shape), // ✅ fixed
          roomId,
        })
        
      );
    } else {
      console.warn("⚠️ WebSocket not ready:", socket.readyState);
    }

    clearCanvas(existingShape, canvas, ctx);
  });

  // mouse move (draw preview)
  canvas.addEventListener("mousemove", (e) => {
    if (clicked) {
      const rect = canvas.getBoundingClientRect();
      const currentX = e.clientX - rect.left;
      const currentY = e.clientY - rect.top;

      const width = currentX - startX;
      const height = currentY - startY;

      clearCanvas(existingShape, canvas, ctx);
      ctx.strokeStyle = "rgb(255,255,255)";
      ctx.strokeRect(startX, startY, width, height);
    }
  });
}

function clearCanvas(
  existingShape: Shape[],
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D
) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgb(0,0,0)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  existingShape.forEach((shape) => {
    if (shape.type === "rect") {
      ctx.strokeStyle = "rgb(255,255,255)";
      ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    }
    if (shape.type === "circle") {
      ctx.strokeStyle = "rgb(255,255,255)";
      ctx.beginPath();
      ctx.arc(shape.x, shape.y, shape.radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
  });
}

// fetch existing shapes from backend
async function getExistingShape(roomId: string  ) {
  const res = await axios.get(`${HTTP_BACKEND}/chat/${roomId}`);
  const messages = res.data.messages;

  const shapes = messages.map((x: { message: string }) => {
    const messageData = JSON.parse(x.message) ;
    return messageData; // ✅ shape directly
  });

  return shapes;
}
