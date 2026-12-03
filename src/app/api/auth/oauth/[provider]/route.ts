import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  const origin = new URL(request.url).origin;

  if (provider !== "google" && provider !== "github") {
    return NextResponse.redirect(`${origin}/login?error=unsupported_provider`);
  }

  if (provider === "google") {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (clientId && clientSecret) {
      const redirectUri = `${origin}/api/auth/oauth/google/callback`;
      const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      authUrl.searchParams.set("client_id", clientId);
      authUrl.searchParams.set("redirect_uri", redirectUri);
      authUrl.searchParams.set("response_type", "code");
      authUrl.searchParams.set("scope", "openid email profile");
      authUrl.searchParams.set("prompt", "select_account");
      return NextResponse.redirect(authUrl.toString());
    }
  }

  if (provider === "github") {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    if (clientId && clientSecret) {
      const redirectUri = `${origin}/api/auth/oauth/github/callback`;
      const authUrl = new URL("https://github.com/login/oauth/authorize");
      authUrl.searchParams.set("client_id", clientId);
      authUrl.searchParams.set("redirect_uri", redirectUri);
      authUrl.searchParams.set("scope", "read:user user:email");
      return NextResponse.redirect(authUrl.toString());
    }
  }

  // Smooth local OAuth consent simulator when .env.local keys are not yet configured
  return NextResponse.redirect(
    `${origin}/auth/oauth-demo?provider=${encodeURIComponent(provider)}`
  );
}
