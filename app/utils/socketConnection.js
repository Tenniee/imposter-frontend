import { useEffect, useRef } from "react";

export default function useGameWebSocket(gameId) {
  const ws = useRef(null);

  useEffect(() => {
    const socket = new WebSocket(`ws://10.0.2.2:8000/ws/games/${gameId}`);
    ws.current = socket;

    socket.onopen = () => console.log("✅ Connected to WS");
    socket.onmessage = (e) => console.log("📥", e.data);
    socket.onerror = (e) => console.log("❌ Error", e.message);
    socket.onclose = () => console.log("🔌 Closed");

    return () => socket.close();
  }, [gameId]);
}
