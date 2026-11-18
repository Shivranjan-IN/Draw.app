import "dotenv/config";
import { WebSocket, WebSocketServer } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken";
import { JWT_SECRIT } from "@repo/backend-common/config";
import { prismaClient } from "@repo/db/client";

const wss = new WebSocketServer({ port: 8000 });

interface User {
  ws: WebSocket;
  rooms: string[];
  userId: string;
}

const users: User[] = [];

function checkUser(token: string): string | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRIT);
    if (typeof decoded === "string") return null;
    if (!decoded || !(decoded as JwtPayload).userId) return null;
    return (decoded as JwtPayload).userId;
  } catch {
    return null;
  }
}

// ── Prevent unhandled errors from crashing the server ──
process.on("uncaughtException", (err) => {
  console.error("[WS] Uncaught Exception (kept alive):", err.message);
});
process.on("unhandledRejection", (reason) => {
  console.error("[WS] Unhandled Rejection (kept alive):", reason);
});

wss.on("connection", function connection(ws, request) {
  const url = request.url;
  if (!url) {
    ws.close();
    return;
  }

  const queryParams = new URLSearchParams(url.split("?")[1]);
  const token = queryParams.get("token") || "";
  const userId = checkUser(token);

  if (!userId) {
    ws.close();
    return;
  }

  const userEntry: User = { ws, rooms: [], userId };
  users.push(userEntry);

  console.log(`[WS] User ${userId} connected. Total users: ${users.length}`);

  // ── JOIN ROOM ──
  ws.on("message", function message(data) {
    let parseData: any;
    try {
      parseData = JSON.parse(typeof data !== "string" ? data.toString() : data);
    } catch {
      console.warn("[WS] Failed to parse message:", data);
      return;
    }

    if (parseData.type === "join_room") {
      const user = users.find((x) => x.ws === ws);
      if (user && !user.rooms.includes(String(parseData.roomId))) {
        user.rooms.push(String(parseData.roomId));
        console.log(`[WS] User ${userId} joined room ${parseData.roomId}`);
      }
    }

    // ── LEAVE ROOM ──
    if (parseData.type === "leave_room") {
      const user = users.find((x) => x.ws === ws);
      if (user) {
        user.rooms = user.rooms.filter((x) => x !== String(parseData.roomId));
        console.log(`[WS] User ${userId} left room ${parseData.roomId}`);
      }
    }

    // ── CHAT (drawing shapes) ──
    if (parseData.type === "chat") {
      const roomId = String(parseData.roomId);
      let shape: any;

      try {
        shape = JSON.parse(parseData.message);
      } catch {
        console.warn("[WS] Invalid chat message payload:", parseData.message);
        return;
      }

      // Broadcast FIRST (so drawing is instant even if DB is down)
      users.forEach((user) => {
        if (user.rooms.includes(roomId) && user.ws !== ws && user.ws.readyState === WebSocket.OPEN) {
          try {
            user.ws.send(
              JSON.stringify({
                type: "chat",
                message: shape,
                roomId,
              })
            );
          } catch (sendErr) {
            console.error("[WS] Send failed:", sendErr);
          }
        }
      });

      // Persist to DB asynchronously (fire-and-forget, never crashes server)
      prismaClient.chat
        .create({
          data: {
            roomId: Number(roomId),
            message: JSON.stringify(shape),
            userId,
          },
        })
        .catch((e: any) => {
          console.error("[WS] DB write failed (non-fatal):", e.message || e);
        });
    }
  });

  // ── DISCONNECT CLEANUP ──
  ws.on("close", () => {
    const idx = users.findIndex((u) => u.ws === ws);
    if (idx !== -1) {
      users.splice(idx, 1);
    }
    console.log(`[WS] User ${userId} disconnected. Total users: ${users.length}`);
  });

  ws.on("error", (err) => {
    console.error(`[WS] Error for user ${userId}:`, err.message);
  });
});

console.log("WebSocket server running on port 8000");