import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ user: {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
  } }, { headers: { "Cache-Control": "no-store" } });
}
