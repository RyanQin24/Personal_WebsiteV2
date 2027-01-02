import { WebSocket } from "ws";

export const maxPayload = 2 * 1024;
const format = { type: "audio/pcm", rate: 24000 };
const starts = new Map<string, { until: number; count: number }>();

// Best-effort per-instance throttle. Use Vercel Firewall for a deployment-wide limit.
export function checkStart(origin: string, host: string, ip: string) {
  if (!process.env.XAI_API_KEY?.trim()) return 503;
  if (!host || (origin !== "https://" + host && origin !== "http://" + host)) return 403;
  const now = Date.now();
  for (const [id, entry] of starts) if (entry.until <= now) starts.delete(id);
  const bucket = starts.get(ip) ?? { until: now + 600_000, count: 0 };
  if (bucket.count >= 6) return 429;
  bucket.count++;
  starts.set(ip, bucket);
  return 0;
}

export function openVoice() {
  return new WebSocket("wss://api.grok.com/v1/realtime?model=grok-voice-latest", {
    headers: { Authorization: "Bearer " + process.env.XAI_API_KEY!.trim() },
    handshakeTimeout: 10_000,
    perMessageDeflate: false,
  });
}

// One upstream socket per visitor. Only fixed-size microphone packets may be forwarded.
export function bridgeCate(
  client: WebSocket,
  voice: WebSocket,
  context: { instructions: string; version: string },
) {
  let ended = false;
  let ready = false;
  const deadline = setTimeout(() => end(4001), 180_000);
  const idle = setTimeout(() => end(4002), 45_000);
  const connecting = setTimeout(() => end(1011), 15_000);

  function end(code = 1000) {
    if (ended) return;
    ended = true;
    clearTimeout(connecting);
    clearTimeout(deadline);
    clearTimeout(idle);
    if (voice.readyState === WebSocket.CONNECTING) voice.terminate();
    else voice.close();
    client.close(code);
  }

  function send(socket: WebSocket, event: object) {
    if (ended || socket.readyState !== WebSocket.OPEN) return;
    if (socket.bufferedAmount > 512_000) return end(1013);
    socket.send(JSON.stringify(event));
  }

  client.on("close", () => end());
  client.on("error", () => end(1011));
  voice.on("close", () => end(1011));
  voice.on("error", () => end(1011));
  voice.on("open", () => {
    send(voice, {
      type: "session.update",
      session: {
        voice: "ara",
        instructions: context.instructions,
        turn_detection: { type: "server_vad" },
        resumption: { enabled: false },
        audio: { input: { format }, output: { format } },
      },
    });
  });

  voice.on("message", (data) => {
    if (ended) return;
    let event;
    try { event = JSON.parse(data.toString()); } catch { return end(1011); }
    switch (event?.type) {
      case "session.updated":
        clearTimeout(connecting);
        ready = true;
        send(client, { type: "ready", version: context.version });
        break;
      case "input_audio_buffer.speech_started":
        idle.refresh();
        send(client, { type: "interrupt" });
        break;
      case "input_audio_buffer.speech_stopped":
        idle.refresh();
        break;
      case "response.output_audio.delta":
      case "response.audio.delta":
        idle.refresh();
        send(client, { type: "audio", audio: event.delta });
        break;
      case "response.done":
        if (event.response?.status === "failed") return end(1011);
        break;
      case "error":
        end(1011);
    }
  });

  let windowStart = Date.now();
  let packets = 0;
  client.on("message", (data, binary) => {
    if (ended || !ready || binary) return end(1008);
    const now = Date.now();
    if (now - windowStart >= 1000) {
      windowStart = now;
      packets = 0;
    }
    if (++packets > 100) return end(1008);
    let event;
    try { event = JSON.parse(data.toString()); } catch { return end(1008); }
    // Exactly 20 ms of 24 kHz mono PCM16, with no additional fields.
    if (event?.type !== "audio" || Object.keys(event).length !== 2 ||
        typeof event.audio !== "string" || !/^[A-Za-z0-9+/]{1280}$/.test(event.audio)) {
      return end(1008);
    }
    send(voice, { type: "input_audio_buffer.append", audio: event.audio });
  });
}
