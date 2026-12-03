/**
 * Optional transactional email sender for Staff Invites.
 * Uses Resend HTTP API when RESEND_API_KEY is configured in `.env.local`.
 * Always degrades gracefully so the Owner dashboard can show the One-Click Invite Link.
 */
export async function sendStaffInviteEmail(input: {
  to: string;
  staffTitle: string;
  invitedBy: string;
  acceptUrl: string;
}): Promise<{ sent: boolean; provider?: string; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Krypton Network <noreply@kryptonmc.fun>";

  if (!resendKey) {
    return { sent: false };
  }

  const html = `
    <div style="background:#05070D;color:#F5F7FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:36px 20px;">
      <div style="max-width:520px;margin:0 auto;background:#090C16;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:32px;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#00D2FF;font-weight:700;">Krypton Network • Staff Invitation</p>
        <h1 style="margin:12px 0 8px;font-size:24px;color:#F5F7FA;">You're Invited to Join the Staff Team</h1>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#94A3B8;">
          <strong style="color:#F5F7FA;">${input.invitedBy}</strong> has invited you to join the Krypton Network Staff Command Center as
          <strong style="color:#00D2FF;">${input.staffTitle}</strong>.
        </p>
        <a href="${input.acceptUrl}" style="display:inline-block;background:#F5F7FA;color:#05070D;text-decoration:none;font-weight:700;font-size:13px;padding:12px 24px;border-radius:12px;">
          Accept Staff Invitation &rarr;
        </a>
        <p style="margin:24px 0 0;font-size:12px;color:#64748B;line-height:1.5;">
          This single-use link expires in 7 days and is locked to <strong>${input.to}</strong>.<br/>
          If the button doesn't open, paste this URL into your browser:<br/>
          <span style="color:#00D2FF;word-break:break-all;">${input.acceptUrl}</span>
        </p>
      </div>
    </div>
  `;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [input.to],
        subject: `You're invited to join Krypton Network Staff (${input.staffTitle})`,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        sent: false,
        provider: "resend",
        error: `Email API returned ${res.status}${errText ? `: ${errText.slice(0, 120)}` : ""}`,
      };
    }

    return { sent: true, provider: "resend" };
  } catch {
    return {
      sent: false,
      provider: "resend",
      error: "Could not reach Resend email service.",
    };
  }
}
