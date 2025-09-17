"use client";

import { WS_URL } from "@/config";

import { useEffect, useState } from "react";
import { Canvas } from "./canvas";

export function RoomCanvas({roomId}: {roomId: string}) {
    const [socket, setSocket] = useState<WebSocket | null>(null);

    useEffect(() => {
        const ws = new WebSocket(`${WS_URL}?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxN2FlNzQ0Yi02ZDcwLTRmN2UtOWZhYy00MGFiYTI4ZWRiMTAiLCJpYXQiOjE3NTc5MTEyNDR9.ga2UVRWOHz4-HL_R8nHP2eRmaMZQnK0W-U3DOzmkL4c`)

        ws.onopen = () => {
            setSocket(ws);
            const data = JSON.stringify({
                type: "join_room",
                roomId: String(roomId),
            });
            console.log(data);
            ws.send(data)
        }
        
    }, [roomId])
   
    if (!socket) {
        return <div>
            Connecting to server....
        </div>
    }

    return <div>
        <Canvas roomId={roomId} socket={socket} />
    </div>
}