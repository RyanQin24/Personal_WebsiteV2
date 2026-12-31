import { createCateAudio } from "./cateAudio";

export async function checkCate() {
  const response = await fetch("/api/cate/version/", { cache: "no-store", signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error("Chat unavailable");
  const { enabled, version } = await response.json();
  if (typeof enabled !== "boolean" || !version) throw new Error("Invalid chat configuration");
  return { enabled, version: version as string };
}

export function createCateSession(
  onReady: () => void,
  onLevel: (level: number) => void,
  onEnd: (message: string) => void,
) {
  let socket: WebSocket | undefined;
  let ready = false;
  let closed = false;
  let checkTimer: number | undefined;
  let connectTimer: number | undefined;

  function sendAudio(audio: string) {
    if (!closed && ready && socket?.readyState === WebSocket.OPEN && socket.bufferedAmount < 128_000) {
      socket.send(JSON.stringify({ type: "audio", audio }));
    }
  }

  const audio = createCateAudio(
    sendAudio,
    onLevel,
    () => finish("Microphone disconnected"),
  );

  function close() {
    if (closed) return;
    closed = true;
    window.clearInterval(checkTimer);
    window.clearTimeout(connectTimer);
    audio.close();
    socket?.close();
  }

  function finish(message: string) {
    if (closed) return;
    close();
    onEnd(message);
  }

  async function start() {
    try {
      await audio.start();
    } catch {
      return finish("Microphone unavailable. Check permissions.");
    }
    if (closed) return;
    try {
      const url = new URL("/api/cate/", location.href);
      url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
      socket = new WebSocket(url);
    } catch {
      return finish("Cannot connect to Cate");
    }
    connectTimer = window.setTimeout(() => finish("Connection timed out"), 20_000);
    socket.onclose = ({ code }) => {
      if (code === 4001) finish("Three-minute demo ended");
      else if (code === 4002) finish("Chat ended due to inactivity");
      else finish("Connection lost. Try again later.");
    };
    socket.onerror = () => finish("Voice unavailable. Try again later.");
    socket.onmessage = ({ data }) => {
      if (closed) return;
      try {
        const event = JSON.parse(data);
        if (event.type === "ready" && !ready) {
          window.clearTimeout(connectTimer);
          ready = true;
          onReady();
          // A socket may outlive its Vercel deployment. Never resume it with old context.
          checkTimer = window.setInterval(async () => {
            try {
              const current = await checkCate();
              if (!current.enabled || current.version !== event.version) finish("Cate updated. Start a new chat.");
            } catch {
              // A transient network failure does not indicate changed context.
            }
          }, 20_000);
        } else if (event.type === "audio") {
          audio.play(event.audio);
        } else if (event.type === "interrupt") {
          audio.interrupt();
        }
      } catch {
        finish("Voice connection interrupted");
      }
    };
  }

  return { start, close, muteMic: audio.muteMic, muteSpeaker: audio.muteSpeaker };
}
