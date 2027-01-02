import { signIn, signOut } from "next-auth/react";

export async function startGoogleSignIn(callbackUrl: string) {
  await signOut({ redirect: false });
  await signIn("google", { callbackUrl }, { prompt: "select_account" });
}
