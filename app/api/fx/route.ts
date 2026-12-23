import { readFxRates } from "@/lib/fx-api";

export async function GET() {
  const rates = await readFxRates();

  if (!rates.cny && !rates.twd) {
    return Response.json({ error: "unavailable" }, { status: 502 });
  }

  return Response.json(rates);
}
