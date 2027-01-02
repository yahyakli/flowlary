import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { compare } from "bcryptjs";
import connectDB, { clientPromise } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import { authConfig } from "./auth.config";
import { headers } from "next/headers";
import { verifyMobileToken } from "@/lib/mobile-auth";
import { reconcileGoogleAccountLink } from "@/lib/google-account-link";

const adapter = MongoDBAdapter(clientPromise);
const nextAuth = NextAuth({
  ...authConfig,
  adapter,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      return reconcileGoogleAccountLink(adapter, user, account, profile);
    },
  },
  providers: [
    ...authConfig.providers,
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = String(credentials.email).toLowerCase();
        const password = String(credentials.password);

        await connectDB();

        const existingUser = await User.findOne({
          email,
        }).lean();

        if (!existingUser) return null;

        const passwordMatches = await compare(
          password,
          existingUser.passwordHash
        );

        if (!passwordMatches) return null;

        return {
          id: existingUser._id.toString(),
          name: existingUser.name,
          email: existingUser.email,
        };
      },
    }),
  ],
});

export const { handlers, signIn, signOut } = nextAuth;

/** Auth.js browser sessions plus short-lived bearer sessions issued to the native app. */
export async function auth() {
  const authorization = (await headers()).get("authorization");
  if (authorization) {
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) return null;

    const user = await verifyMobileToken(match[1]);
    if (!user) return null;

    return {
      user: { id: user.id, name: user.name, email: user.email },
      expires: new Date(Date.now() + 60_000).toISOString(),
    };
  }

  return nextAuth.auth();
}
