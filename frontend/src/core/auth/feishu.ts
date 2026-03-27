import { authClient } from "@/server/better-auth/client";

export async function signInWithFeishu() {
  const callbackURL =
    typeof window === "undefined"
      ? undefined
      : `${window.location.origin}${window.location.pathname}${window.location.search}`;

  await authClient.signIn.oauth2({
    providerId: "feishu",
    callbackURL,
  });
}
