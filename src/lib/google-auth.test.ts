import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next-auth/react", () => ({
  signIn: vi.fn().mockResolvedValue(undefined),
  signOut: vi.fn().mockResolvedValue({ url: "/" }),
}));

const { signIn, signOut } = await import("next-auth/react");
const { startGoogleSignIn } = await import("./google-auth");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Google sign-in", () => {
  it("clears the current Flowlary session before asking Google to select an account", async () => {
    const order: string[] = [];
    vi.mocked(signOut).mockImplementation(async () => {
      order.push("signOut");
      return { url: "/" };
    });
    vi.mocked(signIn).mockImplementation(async () => {
      order.push("signIn");
    });

    await startGoogleSignIn("/dashboard");

    expect(order).toEqual(["signOut", "signIn"]);
    expect(signOut).toHaveBeenCalledWith({ redirect: false });
    expect(signIn).toHaveBeenCalledWith(
      "google",
      { callbackUrl: "/dashboard" },
      { prompt: "select_account" },
    );
  });
});
