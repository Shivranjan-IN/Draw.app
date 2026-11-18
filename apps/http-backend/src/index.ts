import "dotenv/config";
import express from 'express';
import Jwt from "jsonwebtoken";

import { JWT_SECRIT } from '@repo/backend-common/config';
import { middleware } from './middleware';

import { prismaClient } from '@repo/db/client'

import { CreateRoomSchema, CreateUserSchema, SigninSchema } from '@repo/common/types';

import cors from "cors"
const app = express();
app.use(express.json());
app.use(cors());

// ── Prevent unhandled errors from crashing the server ──
process.on("uncaughtException", (err) => {
    console.error("[HTTP] Uncaught Exception (kept alive):", err.message);
});
process.on("unhandledRejection", (reason) => {
    console.error("[HTTP] Unhandled Rejection (kept alive):", reason);
});

// ─── AUTH ENDPOINTS ────────────────────────────────────────────────────────────

app.post("/signup", async (req, res) => {
    const parseData = CreateUserSchema.safeParse(req.body);
    if (!parseData.success) {
        res.status(400).json({ message: "Incorrect Input" });
        return;
    }
    try {
        const user = await prismaClient.user.create({
            data: {
                email: parseData.data.username,
                password: parseData.data.password,
                name: parseData.data.name,
                photo: parseData.data.photo ?? ""
            }
        });
        res.json({ userId: user.id });
    } catch (e: any) {
        console.error("[HTTP] Signup error:", e.message || e);
        res.status(409).json({ message: "User already exists with this email, or database is unavailable." });
    }
});

app.post("/signin", async (req, res) => {
    const parseData = SigninSchema.safeParse(req.body);
    if (!parseData.success) {
        res.status(400).json({ message: "Incorrect Input" });
        return;
    }

    try {
        const user = await prismaClient.user.findFirst({
            where: {
                email: parseData.data.username,
                password: parseData.data.password
            }
        });

        if (!user) {
            res.status(403).json({ message: "Invalid credentials. Please check your email and password." });
            return;
        }

        const token = Jwt.sign({ userId: user.id }, JWT_SECRIT);
        res.json({ token });
    } catch (e: any) {
        console.error("[HTTP] Signin error:", e.message || e);
        res.status(500).json({ message: "Database unavailable. Please try again later." });
    }
});

// ─── USER ENDPOINTS ────────────────────────────────────────────────────────────

/** GET /me — returns current user info */
app.get("/me", middleware, async (req, res) => {
    //@ts-ignore
    const userId = req.userId;
    try {
        const user = await prismaClient.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true, photo: true }
        });
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }
        res.json({ user });
    } catch (e: any) {
        console.error("[HTTP] /me error:", e.message || e);
        res.status(500).json({ message: "Internal server error" });
    }
});

// ─── ROOM ENDPOINTS ────────────────────────────────────────────────────────────

/** POST /room — create a new room */
app.post("/room", middleware, async (req, res) => {
    const parseData = CreateRoomSchema.safeParse(req.body);
    if (!parseData.success) {
        res.status(400).json({ message: "Room name must be 4–20 characters." });
        return;
    }
    //@ts-ignore
    const userId = req.userId;
    try {
        const room = await prismaClient.room.create({
            data: {
                Slug: parseData.data.name,
                adminId: userId
            }
        });
        res.json({ roomId: room.id });
    } catch (e: any) {
        console.error("[HTTP] Room create error:", e.message || e);
        res.status(409).json({ message: "A room with this name already exists, or database is unavailable." });
    }
});

/** GET /rooms — list all rooms for the authenticated user */
app.get("/rooms", middleware, async (req, res) => {
    //@ts-ignore
    const userId = req.userId;
    try {
        const rooms = await prismaClient.room.findMany({
            where: { adminId: userId },
            orderBy: { createdAt: "desc" }
        });
        res.json({ rooms });
    } catch (e: any) {
        console.error("[HTTP] /rooms error:", e.message || e);
        res.json({ rooms: [] });
    }
});

/** GET /room/:slug — get a room by its slug name, returns roomId */
app.get("/room/:slug", middleware, async (req, res) => {
    const slug = req.params.slug;
    try {
        const room = await prismaClient.room.findUnique({
            where: { Slug: slug }
        });
        if (!room) {
            res.status(404).json({ message: "Room not found" });
            return;
        }
        res.json({ roomId: room.id, slug: room.Slug });
    } catch (e: any) {
        console.error("[HTTP] /room/:slug error:", e.message || e);
        res.status(500).json({ message: "Internal server error" });
    }
});

// ─── CHAT / CANVAS MESSAGES ────────────────────────────────────────────────────

/** GET /chat/:roomId — get all shape/chat messages for a room (by numeric ID) */
app.get("/chat/:roomId", async (req, res) => {
    try {
        const roomId = Number(req.params.roomId);
        if (isNaN(roomId)) {
            res.status(400).json({ message: "Invalid roomId" });
            return;
        }
        const messages = await prismaClient.chat.findMany({
            where: { roomId },
            orderBy: { id: "asc" },
            take: 5000
        });
        res.json({ messages });
    } catch (e: any) {
        console.error("[HTTP] /chat/:roomId error:", e.message || e);
        // Return empty array so canvas still loads (just without history)
        res.json({ messages: [] });
    }
});

app.listen(3001, () => {
    console.log("HTTP backend running on port 3001");
});