import type { StaffApplication, SupportTicket } from "@/types/krypton";

async function sendDiscordWebhook(
  webhookUrl: string | undefined,
  payload: Record<string, unknown>
): Promise<void> {
  if (!webhookUrl || !webhookUrl.startsWith("https://")) return;
  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking: never fail user submission if Discord webhook is unreachable
  }
}

export async function notifyTicketWebhook(ticket: SupportTicket) {
  const url = process.env.DISCORD_TICKET_WEBHOOK_URL;
  await sendDiscordWebhook(url, {
    username: "Krypton Support Desk",
    embeds: [
      {
        title: `New Support Ticket ${ticket.id}`,
        description: ticket.subject,
        color: 0x00d2ff,
        fields: [
          { name: "Category", value: ticket.category, inline: true },
          { name: "Priority", value: ticket.priority, inline: true },
          { name: "Minecraft IGN", value: ticket.ign, inline: true },
          { name: "Discord", value: ticket.discord, inline: true },
          ...(ticket.evidenceUrl
            ? [{ name: "Evidence", value: ticket.evidenceUrl, inline: false }]
            : []),
        ],
        timestamp: ticket.createdAt,
      },
    ],
  });
}

export async function notifyApplicationWebhook(app: StaffApplication) {
  const url = process.env.DISCORD_STAFF_WEBHOOK_URL;
  await sendDiscordWebhook(url, {
    username: "Krypton Recruitment",
    embeds: [
      {
        title: `New Staff Application ${app.id} — ${app.roleTitle}`,
        color: 0xe83bf5,
        fields: [
          { name: "Minecraft IGN", value: app.ign, inline: true },
          { name: "Discord", value: app.discord, inline: true },
          { name: "Age / TZ", value: `${app.age} • ${app.timezone}`, inline: true },
          { name: "Availability", value: app.availability, inline: true },
          ...(app.portfolioUrl
            ? [{ name: "Portfolio", value: app.portfolioUrl, inline: false }]
            : []),
          {
            name: "Why Krypton Network",
            value: app.whyKrypton.slice(0, 900),
            inline: false,
          },
        ],
        timestamp: app.createdAt,
      },
    ],
  });
}
