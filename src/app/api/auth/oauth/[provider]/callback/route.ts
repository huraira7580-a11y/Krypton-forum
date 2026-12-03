import { NextRequest, NextResponse } from "next/server";
import { issueSessionForUser } from "@/lib/auth";
import { createOrLinkOAuthUser } from "@/lib/db";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=oauth_cancelled`);
  }

  try {
    if (provider === "google") {
      const clientId = process.env.GOOGLE_CLIENT_ID!;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET!;
      const redirectUri = `${origin}/api/auth/oauth/google/callback`;

      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });
      const tokenJson = (await tokenRes.json()) as { access_token?: string };
      if (!tokenJson.access_token) throw new Error("No Google access token");

      const profileRes = await fetch(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        {
          headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        }
      );
      const profile = (await profileRes.json()) as {
        email?: string;
        name?: string;
      };
      if (!profile.email) throw new Error("No Google email");

      const user = await createOrLinkOAuthUser({
        provider: "google",
        email: profile.email,
        displayName: profile.name || profile.email.split("@")[0],
      });

      const res = NextResponse.redirect(`${origin}/profile`);
      await issueSessionForUser(res, user.id, true);
      return res;
    }

    if (provider === "github") {
      const clientId = process.env.GITHUB_CLIENT_ID!;
      const clientSecret = process.env.GITHUB_CLIENT_SECRET!;
      const redirectUri = `${origin}/api/auth/oauth/github/callback`;

      const tokenRes = await fetch(
        "https://github.com/login/oauth/access_token",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            client_id: clientId,
            client_secret: clientSecret,
            code,
            redirect_uri: redirectUri,
          }),
        }
      );
      const tokenJson = (await tokenRes.json()) as { access_token?: string };
      if (!tokenJson.access_token) throw new Error("No GitHub access token");

      const userRes = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${tokenJson.access_token}`,
          "User-Agent": "KryptonNetworkPortal",
        },
      });
      const ghUser = (await userRes.json()) as {
        login?: string;
        name?: string;
        email?: string | null;
      };

      let email = ghUser.email;
      if (!email) {
        const emailsRes = await fetch("https://api.github.com/user/emails", {
          headers: {
            Authorization: `Bearer ${tokenJson.access_token}`,
            "User-Agent": "KryptonNetworkPortal",
          },
        });
        const emails = (await emailsRes.json()) as Array<{
          email: string;
          primary: boolean;
        }>;
        email =
          emails.find((e) => e.primary)?.email ??
          emails[0]?.email ??
          `${ghUser.login || "github"}@users.noreply.github.com`;
      }

      const user = await createOrLinkOAuthUser({
        provider: "github",
        email,
        displayName: ghUser.name || ghUser.login || "GitHubPlayer",
        preferredUsername: ghUser.login,
      });

      const res = NextResponse.redirect(`${origin}/profile`);
      await issueSessionForUser(res, user.id, true);
      return res;
    }

    return NextResponse.redirect(`${origin}/login?error=invalid_provider`);
  } catch {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }
}
