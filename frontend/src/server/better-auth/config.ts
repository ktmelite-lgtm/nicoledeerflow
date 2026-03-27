import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins/generic-oauth";

import { env } from "@/env";

const feishuOAuthEnabled = Boolean(env.FEISHU_APP_ID && env.FEISHU_APP_SECRET);

const plugins = feishuOAuthEnabled
  ? [
      genericOAuth({
        config: [
          {
            providerId: "feishu",
            clientId: env.FEISHU_APP_ID!,
            clientSecret: env.FEISHU_APP_SECRET!,
            authorizationUrl: "https://open.feishu.cn/open-apis/authen/v1/authorize",
            tokenUrl: "https://open.feishu.cn/open-apis/authen/v2/oauth/token",
            scopes: ["openid", "profile"],
            getUserInfo: async (tokens) => {
              const response = await fetch(
                "https://open.feishu.cn/open-apis/authen/v1/user_info",
                {
                  headers: {
                    Authorization: `Bearer ${tokens.accessToken}`,
                  },
                },
              );

              if (!response.ok) {
                return null;
              }

              const payload = (await response.json()) as {
                code?: number;
                data?: {
                  open_id?: string;
                  union_id?: string;
                  user_id?: string;
                  name?: string;
                  en_name?: string;
                  avatar_url?: string;
                  email?: string;
                  enterprise_email?: string;
                };
              };

              if (payload.code !== 0 || !payload.data) {
                return null;
              }

              const profile = payload.data;
              const email = profile.email ?? profile.enterprise_email;
              const id = profile.open_id ?? profile.union_id ?? profile.user_id;

              if (!id) {
                return null;
              }

              return {
                id,
                name: profile.name ?? profile.en_name ?? id,
                email,
                emailVerified: Boolean(email),
                image: profile.avatar_url,
              };
            },
          },
        ],
      }),
    ]
  : [];

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
  },
  plugins,
});

export type Session = typeof auth.$Infer.Session;
