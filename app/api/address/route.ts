import { getLiveAccount } from "@/lib/auth";
import { searchFrenchAddresses } from "@/lib/address-api";

export async function GET(request: Request) {
  const account = await getLiveAccount();
  if (account.status !== "ok" || account.profile.role !== "host") {
    return Response.json({ error: "not allowed" }, { status: 403 });
  }

  const query = new URL(request.url).searchParams.get("q") ?? "";
  const search = await searchFrenchAddresses(query);

  if (!search) {
    return Response.json({ error: "unavailable" }, { status: 502 });
  }

  return Response.json(search);
}
