import { SignJWT, jwtVerify } from "jose";

const issuer = "flowlary";
const audience = "flowlary-mobile";
const tokenLifetimeSeconds = 60 * 60 * 24 * 30;

function signingKey() {
  const secret = process.env.MOBILE_AUTH_SECRET || process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET must be configured to issue mobile sessions.");
  return new TextEncoder().encode(secret);
}

export type MobileAuthUser = { id: string; name: string; email: string };

export async function issueMobileToken(user: MobileAuthUser) {
  const now = Math.floor(Date.now() / 1000);
  const token = await new SignJWT({ name: user.name, email: user.email, tokenUse: "mobile" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(user.id)
    .setIssuedAt(now)
    .setExpirationTime(now + tokenLifetimeSeconds)
    .sign(signingKey());
  return { token, expiresAt: new Date((now + tokenLifetimeSeconds) * 1000).toISOString() };
}

export async function verifyMobileToken(token: string): Promise<MobileAuthUser | null> {
  try {
    const { payload } = await jwtVerify(token, signingKey(), { issuer, audience, algorithms: ["HS256"] });
    if (payload.tokenUse !== "mobile" || !payload.sub || typeof payload.email !== "string") return null;
    return { id: payload.sub, email: payload.email, name: typeof payload.name === "string" ? payload.name : "" };
  } catch {
    return null;
  }
}
