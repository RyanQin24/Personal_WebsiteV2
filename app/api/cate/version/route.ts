import { readCateContext } from "@/lib/cate/context";

// Recomputed by next build on each deployment. No character notes or credentials in this response.
export const dynamic = "force-static";

export async function GET() {
  const { version } = await readCateContext();
  return Response.json({ version, enabled: Boolean(process.env.XAI_API_KEY?.trim()) });
}
