import { siteConfig } from "@/config/site";
import type {
  LiveDiscordData,
  LiveServerStatusData,
  LiveYouTubeData,
  YouTubeVideoItem,
} from "@/types/krypton";

interface McSrvStatPayload {
  online?: boolean;
  players?: {
    online?: number;
    max?: number;
    list?: Array<{ name?: string } | string>;
  };
  version?: string;
  motd?: {
    clean?: string[];
    html?: string[];
    raw?: string[];
  };
  icon?: string;
}

export async function fetchServerStatus(): Promise<LiveServerStatusData> {
  const started = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);

    const res = await fetch(siteConfig.mcStatusEndpoint, {
      headers: {
        Accept: "application/json",
        "User-Agent": "KryptonNetworkPortal/2.0",
      },
      next: { revalidate: 60 },
      signal: controller.signal,
    });
    clearTimeout(timer);

    const latencyMs = Math.max(8, Date.now() - started);

    if (!res.ok) {
      throw new Error(`Status HTTP ${res.status}`);
    }

    const data = (await res.json()) as McSrvStatPayload;
    const online = Boolean(data.online);
    const list = (data.players?.list ?? [])
      .map((entry) => (typeof entry === "string" ? entry : entry.name ?? ""))
      .filter(Boolean);

    return {
      online,
      ip: siteConfig.serverIp,
      players: {
        online: online ? data.players?.online ?? 0 : 0,
        max: data.players?.max ?? 0,
        list,
      },
      version: data.version || siteConfig.supportedVersions,
      motd: {
        clean: (data.motd?.clean ?? []).filter((l) => l.trim().length > 0),
        html: (data.motd?.html ?? []).filter((l) => l.trim().length > 0),
        raw: (data.motd?.raw ?? []).filter((l) => l.trim().length > 0),
      },
      icon: data.icon ?? null,
      latencyMs,
      checkedAt: new Date().toISOString(),
      reachable: true,
    };
  } catch {
    return {
      online: false,
      ip: siteConfig.serverIp,
      players: { online: 0, max: 0, list: [] },
      version: siteConfig.supportedVersions,
      motd: { clean: [], html: [], raw: [] },
      icon: null,
      latencyMs: null,
      checkedAt: new Date().toISOString(),
      reachable: false,
    };
  }
}

interface DiscordInvitePayload {
  approximate_member_count?: number;
  approximate_presence_count?: number;
  guild?: {
    id?: string;
    name?: string;
    icon?: string | null;
  };
}

export async function fetchDiscordCommunity(): Promise<LiveDiscordData> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(
      `https://discord.com/api/v9/invites/${siteConfig.discordInviteCode}?with_counts=true`,
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "KryptonNetworkPortal/2.0",
        },
        next: { revalidate: 60 },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Discord HTTP ${res.status}`);
    }

    const data = (await res.json()) as DiscordInvitePayload;
    const guildId = data.guild?.id;
    const iconHash = data.guild?.icon;
    const ext = iconHash?.startsWith("a_") ? "gif" : "png";
    const guildIcon =
      guildId && iconHash
        ? `https://cdn.discordapp.com/icons/${guildId}/${iconHash}.${ext}?size=128`
        : null;

    return {
      live: true,
      guildName: data.guild?.name || siteConfig.networkName,
      memberCount: data.approximate_member_count ?? null,
      onlineCount: data.approximate_presence_count ?? null,
      guildIcon,
      inviteUrl: siteConfig.discordInviteUrl,
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return {
      live: false,
      guildName: siteConfig.networkName,
      memberCount: null,
      onlineCount: null,
      guildIcon: null,
      inviteUrl: siteConfig.discordInviteUrl,
      checkedAt: new Date().toISOString(),
    };
  }
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

let youtubeMemoryCache: { data: LiveYouTubeData; expiresAt: number } | null = null;

export async function fetchYouTubeVideos(): Promise<LiveYouTubeData> {
  if (youtubeMemoryCache && youtubeMemoryCache.expiresAt > Date.now()) {
    return youtubeMemoryCache.data;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);

    const handleUrl = `https://www.youtube.com/${siteConfig.youtubeHandle}`;
    const pageRes = await fetch(handleUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 3600 },
      signal: controller.signal,
    });

    const html = await pageRes.text();
    const channelMatch =
      html.match(/"channelId":"(UC[a-zA-Z0-9_-]+)"/) ||
      html.match(/channel_id=(UC[a-zA-Z0-9_-]+)/) ||
      html.match(/"externalId":"(UC[a-zA-Z0-9_-]+)"/);

    const channelId = channelMatch ? channelMatch[1] : null;
    if (!channelId) {
      clearTimeout(timer);
      throw new Error("Could not extract channelId");
    }

    const rssRes = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`,
      {
        headers: { "User-Agent": "KryptonNetworkPortal/2.0" },
        next: { revalidate: 3600 },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (!rssRes.ok) {
      throw new Error(`RSS HTTP ${rssRes.status}`);
    }

    const xml = await rssRes.text();
    const entryMatches = [
      ...xml.matchAll(
        /<entry>[\s\S]*?<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<title>([^<]+)<\/title>[\s\S]*?<published>([^<]+)<\/published>[\s\S]*?<\/entry>/g
      ),
    ];

    const videos: YouTubeVideoItem[] = entryMatches.slice(0, 6).map((m) => {
      const videoId = m[1].trim();
      return {
        videoId,
        title: decodeXmlEntities(m[2].trim()),
        published: m[3].trim(),
        thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        url: `https://www.youtube.com/watch?v=${videoId}`,
      };
    });

    const result: LiveYouTubeData = {
      live: videos.length > 0,
      channelId,
      channelUrl: siteConfig.youtubeChannelUrl,
      handle: siteConfig.youtubeHandle,
      videos,
      checkedAt: new Date().toISOString(),
    };

    youtubeMemoryCache = {
      data: result,
      expiresAt: Date.now() + 3600 * 1000,
    };

    return result;
  } catch {
    return {
      live: false,
      channelId: null,
      channelUrl: siteConfig.youtubeChannelUrl,
      handle: siteConfig.youtubeHandle,
      videos: [],
      checkedAt: new Date().toISOString(),
    };
  }
}
