import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/lib/mobile-auth", () => ({ verifyMobileToken: vi.fn() }));

const { headers } = await import("next/headers");
const { verifyMobileToken } = await import("@/lib/mobile-auth");
const { GET } = await import("./route");

const mockedHeaders = vi.mocked(headers);
const mockedVerifyMobileToken = vi.mocked(verifyMobileToken);
const user = { id: "user-1", name: "Test User", email: "test@example.com" };

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Mobile session API", () => {
  it("does not treat a browser cookie as a native app session", async () => {
    mockedHeaders.mockResolvedValue(new Headers({ cookie: "authjs.session-token=stale" }));

    const response = await GET();

    expect(response.status).toBe(401);
    expect(mockedVerifyMobileToken).not.toHaveBeenCalled();
  });

  it("returns the user identified by the native bearer token", async () => {
    mockedHeaders.mockResolvedValue(new Headers({ authorization: "Bearer mobile-token" }));
    mockedVerifyMobileToken.mockResolvedValue(user);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ user });
    expect(mockedVerifyMobileToken).toHaveBeenCalledWith("mobile-token");
  });
});
