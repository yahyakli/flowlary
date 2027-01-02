import { handlers } from "@/lib/auth";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

function clearGoogleSignInSession(request: NextRequest, response: Response) {
  if (!request.nextUrl.pathname.endsWith("/api/auth/signin/google")) return response;

  const cookieNames = new Set(
    (request.headers.get("cookie") ?? "")
      .split(";")
      .map((cookie) => cookie.trim().split("=", 1)[0])
      .filter((name) => /^(?:__Secure-)?authjs\.session-token(?:\.\d+)?$/.test(name)),
  );
  const securePrefix = request.nextUrl.protocol === "https:" ? "__Secure-" : "";
  cookieNames.add(`${securePrefix}authjs.session-token`);

  const headers = new Headers(response.headers);
  for (const name of cookieNames) {
    const secure = name.startsWith("__Secure-") ? "; Secure" : "";
    headers.append(
      "Set-Cookie",
      `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax${secure}`,
    );
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function GET(req: NextRequest) {
  return clearGoogleSignInSession(req, await handlers.GET(req));
}

export async function POST(req: NextRequest) {
  return clearGoogleSignInSession(req, await handlers.POST(req));
}
