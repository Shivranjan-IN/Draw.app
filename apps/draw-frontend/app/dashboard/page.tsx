"use client";

import { HTTP_BACKEND } from "@/config";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { Plus, LogOut, ArrowRight, Layers } from "lucide-react";

interface Room {
  id: number;
  Slug: string;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [newRoomName, setNewRoomName] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joinSlug, setJoinSlug] = useState("");
  const [token, setToken] = useState<string | null>(null);

  // Read token on client side only
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) {
      router.push("/signin");
    } else {
      setToken(t);
    }
  }, [router]);

  const fetchRooms = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${HTTP_BACKEND}/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setRooms(data.rooms || []);
    } catch {
      setError("Failed to load rooms.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchRooms();
  }, [token, fetchRooms]);

  const createRoom = async () => {
    if (!newRoomName.trim() || newRoomName.trim().length < 4) {
      setError("Room name must be at least 4 characters.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch(`${HTTP_BACKEND}/room`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newRoomName.trim() }),
      });
      const data = await res.json();
      if (data.roomId) {
        router.push(`/canvas/${data.roomId}`);
      } else {
        setError(data.message || "Failed to create room.");
      }
    } catch {
      setError("Network error.");
    } finally {
      setCreating(false);
    }
  };

  const joinRoom = async () => {
    if (!joinSlug.trim()) return;
    try {
      const res = await fetch(`${HTTP_BACKEND}/room/${joinSlug.trim()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.roomId) {
        router.push(`/canvas/${data.roomId}`);
      } else {
        setError("Room not found.");
      }
    } catch {
      setError("Network error.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/signin");
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-800 font-sans relative overflow-hidden">
      {/* Organic Background Mesh */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-[100%] bg-purple-200/40 blur-[100px] mix-blend-multiply animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-[100%] bg-rose-200/40 blur-[120px] mix-blend-multiply animate-pulse" style={{ animationDelay: "2s" }} />
        <div className="absolute top-[20%] left-[30%] w-[60%] h-[60%] rounded-[100%] bg-teal-100/50 blur-[130px] mix-blend-multiply animate-pulse" style={{ animationDelay: "4s" }} />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/60 bg-white/40 backdrop-blur-xl px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white border border-white/80 rounded-xl flex items-center justify-center shadow-sm">
            <Layers size={20} className="text-slate-700" />
          </div>
          <span className="text-xl font-medium tracking-wide text-slate-800">Draw.app</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium text-sm px-4 py-2 rounded-full hover:bg-white/50"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-medium mb-3 text-slate-800 tracking-tight">Your Studio</h1>
        <p className="text-slate-500 mb-12 font-light text-lg">Create a new canvas or jump back into a flow.</p>

        {error && (
          <div className="mb-8 px-6 py-4 bg-rose-50/50 border border-rose-200 rounded-2xl text-rose-600 text-sm shadow-sm backdrop-blur-md">
            {error}
          </div>
        )}

        {/* Create + Join Row */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {/* Create Room */}
          <div className="bg-white/40 backdrop-blur-xl border border-white/80 rounded-[2rem] p-8 flex flex-col gap-5 shadow-[0_8px_32px_rgba(0,0,0,0.02)]">
            <h2 className="text-xl font-medium flex items-center gap-3 text-slate-800">
              <div className="p-2 bg-white rounded-lg shadow-sm"><Plus size={20} className="text-rose-400" /></div>
              New Canvas
            </h2>
            <input
              type="text"
              placeholder="e.g. system-architecture"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createRoom()}
              className="bg-white/60 border border-white/80 rounded-2xl px-5 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all shadow-sm"
            />
            <button
              onClick={createRoom}
              disabled={creating}
              className="w-full bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-white font-medium py-3.5 rounded-2xl transition-all shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {creating ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create &amp; Flow <ArrowRight size={16} /></>
              )}
            </button>
          </div>

          {/* Join Room */}
          <div className="bg-white/40 backdrop-blur-xl border border-white/80 rounded-[2rem] p-8 flex flex-col gap-5 shadow-[0_8px_32px_rgba(0,0,0,0.02)]">
            <h2 className="text-xl font-medium flex items-center gap-3 text-slate-800">
              <div className="p-2 bg-white rounded-lg shadow-sm"><ArrowRight size={20} className="text-teal-400" /></div>
              Join Canvas
            </h2>
            <input
              type="text"
              placeholder="Canvas link or slug"
              value={joinSlug}
              onChange={(e) => setJoinSlug(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && joinRoom()}
              className="bg-white/60 border border-white/80 rounded-2xl px-5 py-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-400 transition-all shadow-sm"
            />
            <button
              onClick={joinRoom}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-3.5 rounded-2xl transition-all shadow-md hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              Enter Canvas <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Room List */}
        <h2 className="text-2xl font-medium mb-6 text-slate-800 tracking-tight">Recent Flows</h2>
        {loading ? (
          <div className="flex gap-4 items-center text-slate-500 bg-white/30 p-8 rounded-[2rem] backdrop-blur-xl border border-white/60">
            <div className="w-6 h-6 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
            <span className="font-light">Loading canvases...</span>
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-slate-500 font-light bg-white/30 backdrop-blur-xl border border-white/60 rounded-[2rem] p-12 text-center">
            Your studio is empty. Create a new canvas above to begin.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => router.push(`/canvas/${room.id}`)}
                className="group bg-white/40 backdrop-blur-xl border border-white/80 hover:bg-white/60 rounded-[2rem] p-6 text-left transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    <Layers size={20} className="text-slate-600" />
                  </div>
                  <ArrowRight size={18} className="text-slate-400 group-hover:text-slate-800 transition-colors mt-1" />
                </div>
                <p className="font-medium text-slate-800 truncate text-lg mb-1">{room.Slug}</p>
                <p className="text-slate-500 font-light text-sm">
                  {new Date(room.createdAt).toLocaleDateString()}
                </p>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
