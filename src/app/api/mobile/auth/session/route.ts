import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { verifyMobileToken } from "@/lib/mobile-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const authorization = (await headers()).get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  const user = match ? await verifyMobileToken(match[1]) : null;
  if (!user) return NextResponse.json({ error: "Unauthorized" }, {
    status: 401,
    headers: { "Cache-Control": "no-store" },
  });
  return NextResponse.json({ user: {
    id: user.id,
    name: user.name,
    email: user.email,
  } }, { headers: { "Cache-Control": "no-store" } });
}
