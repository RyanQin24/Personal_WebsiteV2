import { createServer } from "node:http";
import { parseArgs } from "node:util";
import next from "next";
import { WebSocketServer } from "ws";
import { readCateContext } from "../lib/cate/context.ts";
import { bridgeCate, checkStart, maxPayload, openVoice } from "../lib/cate/relay.ts";

// Plain next dev/start cannot handle WebSocket upgrades. Share the Vercel
// relay locally and pass Next's HMR upgrades through to its own handler.
const { values } = parseArgs({ options: {
  dev: { type: "boolean", default: false },
  hostname: { type: "string", default: "127.0.0.1" },
  port: { type: "string", default: process.env.PORT || "3000" },
} });
const { dev, hostname } = values;
const port = Number(values.port);
process.env.NODE_ENV ??= dev ? "development" : "production";
// Next attaches its own listener on the first request and closes upgrades to
// known app paths. Give it only the upgrades that aren't for the voice relay.
const nextUpgrades = createServer();
const app = next({ dev, hostname, port, httpServer: nextUpgrades });
await app.prepare();
const server = createServer(app.getRequestHandler());
const sockets = new WebSocketServer({ noServer: true, maxPayload });

server.on("upgrade", async (request, socket, head) => {
  if (request.url !== "/api/cate/") {
    if (!nextUpgrades.emit("upgrade", request, socket, head)) socket.destroy();
    return;
  }
  socket.on("error", () => socket.destroy());
  const status = checkStart(request.headers.origin ?? "", request.headers.host ?? "", socket.remoteAddress);
  if (status) return socket.end("HTTP/1.1 " + status + " Unavailable\r\nConnection: close\r\n\r\n");
  try {
    const context = await readCateContext();
    sockets.handleUpgrade(request, socket, head, (client) => bridgeCate(client, openVoice(), context));
  } catch {
    socket.destroy();
  }
});

server.listen(port, hostname, () => console.log("Listening on http://" + hostname + ":" + port));
