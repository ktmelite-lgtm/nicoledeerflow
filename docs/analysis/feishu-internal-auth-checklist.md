# Feishu Internal Auth Checklist

This checklist is for single-tenant internal deployment with Feishu login.

## 1. Feishu Open Platform Setup

1. Create an internal app.
2. Enable auth scope for user identity with minimum permissions.
3. Configure OAuth redirect URI as:
   - `https://<your-domain>/api/auth/oauth2/callback/feishu`
4. Keep App ID and App Secret in runtime env only.

## 2. Runtime Environment Variables

Set the following in frontend runtime env:

1. `FEISHU_APP_ID=<your-app-id>`
2. `FEISHU_APP_SECRET=<your-app-secret>`
3. `NEXT_PUBLIC_FEISHU_LOGIN_ENABLED=true`
4. `NEXT_PUBLIC_FEISHU_DEBUG_MODE=true` for debug only, `false` in production.
5. `BETTER_AUTH_SECRET=<strong-random-secret>`

## 3. Nginx and Routing Checks

1. Ensure traffic goes through unified port `2026` in dev.
2. Ensure `/api/auth/*` requests are not blocked.
3. Ensure callback path is reachable from internet in test/prod.
4. Keep HTTPS enabled in test/prod.

## 4. Login Flow Validation

1. Open any page and click `Sign in with Feishu`.
2. Complete Feishu login.
3. Confirm browser returns to the page before login.
4. Confirm session cookie is set by Better Auth.
5. Refresh page and verify still logged in.

## 5. Debug Script Validation

1. Set `NEXT_PUBLIC_FEISHU_DEBUG_MODE=true`.
2. Open any page and verify script loaded:
   - `https://lf-package-cn.feishucdn.com/obj/feishu-static/op/fe/devtools_frontend/remote-debug-0.0.1-alpha.6.js`
3. Set `NEXT_PUBLIC_FEISHU_DEBUG_MODE=false` and verify script is not injected.

## 6. Security Checklist

1. Rotate leaked secrets immediately if exposed in docs/logs/chat.
2. Never commit `FEISHU_APP_SECRET` to repository.
3. Restrict app visibility to internal organization users only.
4. Keep OAuth scope minimal and review regularly.
