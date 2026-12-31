import { ipAddress, upgradeWebSocket } from "@vercel/functions";
import { readCateContext } from "@/lib/cate/context";
import { bridgeCate, checkStart, maxPayload, openVoice } from "@/lib/cate/relay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 200;

export async function GET(request: Request) {
  const headers = request.headers;
  // Vercel handles the protocol upgrade. Only accept same-origin browser calls.
  if (!headers.has("origin")) return new Response(null, { status: 426 });
  const status = checkStart(headers.get("origin") ?? "", headers.get("host") ?? "", ipAddress(request) ?? "unknown");
  if (status) return new Response(null, { status });

  const context = await readCateContext();
  return upgradeWebSocket((socket) => bridgeCate(socket, openVoice(), context), { maxPayload })
    .catch(() => new Response(null, { status: 426 }));
}
