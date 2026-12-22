import { readEuroCnyRate } from "@/lib/fx-api";

export async function GET() {
  const rate = await readEuroCnyRate();

  if (!rate) {
    return Response.json({ error: "unavailable" }, { status: 502 });
  }

  return Response.json(rate);
}
