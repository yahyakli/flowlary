import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { handlers } from "@/lib/auth";

vi.mock("@/lib/auth", () => ({
  handlers: { GET: vi.fn(), POST: vi.fn() },
}));

const { GET, POST } = await import("./route");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Auth.js Google sign-in route", () => {
  it("expires the browser session cookie before starting Google OAuth", async () => {
    vi.mocked(handlers.POST).mockResolvedValue(new Response(null, {
      status: 302,
      headers: {
        Location: "https://accounts.google.com/",
        "Set-Cookie": "authjs.state=oauth-state; Path=/",
      },
    }));
    const request = new NextRequest("https://flowlary.example/api/auth/signin/google", {
      method: "POST",
      headers: { Cookie: "__Secure-authjs.session-token=stale-session" },
    });

    const response = await POST(request);
    const setCookie = response.headers.get("set-cookie") ?? "";

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("https://accounts.google.com/");
    expect(setCookie).toContain("authjs.state=oauth-state");
    expect(setCookie).toContain("__Secure-authjs.session-token=");
    expect(setCookie).toContain("Max-Age=0");
  });

  it("leaves cookies unchanged for non-Google Auth.js requests", async () => {
    vi.mocked(handlers.GET).mockResolvedValue(new Response("ok"));
    const request = new NextRequest("https://flowlary.example/api/auth/session");

    const response = await GET(request);

    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
