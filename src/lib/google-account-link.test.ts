import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Profile, User } from "next-auth";
import type { Adapter } from "next-auth/adapters";
import { reconcileGoogleAccountLink } from "./google-account-link";

const oldUser: User = { id: "old-user", email: "old@example.com" };
const selectedProfile: Profile = {
  email: "selected@example.com",
  email_verified: true,
  name: "Selected User",
  picture: "https://example.com/avatar.png",
};
const selectedAccount = {
  provider: "google",
  providerAccountId: "google-account-id",
  type: "oidc",
};

describe("Google account link reconciliation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("moves a previously mislinked Google identity to the user matching its verified email", async () => {
    const selectedUser = {
      id: "selected-user",
      email: "selected@example.com",
      name: "Selected User",
      emailVerified: new Date(),
    };
    const adapter = {
      getUserByEmail: vi.fn().mockResolvedValue(selectedUser),
      createUser: vi.fn(),
      unlinkAccount: vi.fn(),
      linkAccount: vi.fn(),
    } satisfies Adapter;

    const allowed = await reconcileGoogleAccountLink(
      adapter,
      oldUser,
      selectedAccount,
      selectedProfile,
    );

    expect(allowed).toBe(true);
    expect(adapter.unlinkAccount).toHaveBeenCalledWith({
      provider: "google",
      providerAccountId: "google-account-id",
    });
    expect(adapter.linkAccount).toHaveBeenCalledWith(expect.objectContaining({
      userId: "selected-user",
      provider: "google",
      providerAccountId: "google-account-id",
    }));
  });

  it("rejects a mismatched Google identity when its email is not verified", async () => {
    const adapter = {
      getUserByEmail: vi.fn(),
      createUser: vi.fn(),
      unlinkAccount: vi.fn(),
      linkAccount: vi.fn(),
    } satisfies Adapter;

    const allowed = await reconcileGoogleAccountLink(
      adapter,
      oldUser,
      selectedAccount,
      { ...selectedProfile, email_verified: false },
    );

    expect(allowed).toBe(false);
    expect(adapter.getUserByEmail).not.toHaveBeenCalled();
  });
});
