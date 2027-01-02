import { randomUUID } from "node:crypto";
import type { Adapter, AdapterAccount } from "next-auth/adapters";
import type { Account, Profile, User } from "next-auth";

export async function reconcileGoogleAccountLink(
  adapter: Adapter,
  user: User,
  account: Account | null | undefined,
  profile: Profile | undefined,
) {
  if (account?.provider !== "google") return true;

  const email = typeof profile?.email === "string" ? profile.email.trim().toLowerCase() : "";
  if (!email || profile?.email_verified !== true) return false;
  if (user.email?.trim().toLowerCase() === email) return true;

  if (!adapter.getUserByEmail || !adapter.createUser || !adapter.unlinkAccount || !adapter.linkAccount) {
    throw new Error("Google account reconciliation requires a complete authentication adapter.");
  }

  const targetUser = await adapter.getUserByEmail(email) ?? await adapter.createUser({
    id: randomUUID(),
    name: typeof profile.name === "string" ? profile.name : null,
    email,
    emailVerified: new Date(),
    image: typeof profile.picture === "string" ? profile.picture : null,
  });
  if (!targetUser) throw new Error("Could not find or create the Google account owner.");

  await adapter.unlinkAccount({
    provider: "google",
    providerAccountId: account.providerAccountId,
  });
  const correctedAccount: AdapterAccount = {
    ...account,
    provider: "google",
    type: "oidc",
    userId: targetUser.id,
  };
  await adapter.linkAccount(correctedAccount);

  return true;
}
