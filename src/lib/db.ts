import { promises as fs } from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import { siteConfig } from "@/config/site";
import type {
  AuthProviderType,
  ForumCategory,
  ForumReply,
  ForumThread,
  KryptonDb,
  PublicProfileData,
  RankId,
  SafeUser,
  SiteBroadcast,
  StaffApplication,
  StaffDepartment,
  StaffInvite,
  StoredSession,
  StoredUser,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  UserNetworkRole,
} from "@/types/krypton";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

export function toSafeUser(user: StoredUser): SafeUser {
  const { passwordHash: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

function createInitialSeed(): KryptonDb {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();

  // Seeded public creator profile so /profile/zxp_gaming works out-of-the-box
  const users: StoredUser[] = [
    {
      id: "usr-zxp-founder",
      username: "zxp_gaming",
      displayName: "ZXP_GAMING",
      email: "founder@kryptonmc.fun",
      passwordHash: null,
      provider: "credentials",
      connectedProviders: ["credentials"],
      avatarUrl: null,
      minecraftIgn: "ZXP_GAMING",
      discordUsername: "zxp_gaming",
      bio: "Founder of Krypton Network & Gaming Content Creator (70K+ Subscribers on YouTube). See you in Survival, Lifesteal, BedWars & SkyWars!",
      bannerColor: "#00D2FF",
      role: "Owner",
      createdAt: hoursAgo(240),
    },
  ];

  const threads: ForumThread[] = [
    {
      id: "kryptonmc-official-launch-and-roadmap",
      title: "Official Krypton Network Launch & Season 1 Roadmap",
      category: "Announcements",
      author: "ZXP_GAMING",
      authorUsername: "zxp_gaming",
      authorAvatarUrl: null,
      rank: "Owner",
      tags: ["official", "roadmap", "launch"],
      official: true,
      pinned: true,
      content: `Welcome to the official **Krypton Network** community hub!

When we started building \`play.kryptonmc.fun\`, the mission was simple: create a responsive, zero pay-to-win Minecraft network supporting **Java 1.8 – Latest (1.21+)** where our 70K+ YouTube and Discord community can play together every day without lag or unfair rank walls.

### Core Realms Live Right Now
- **Survival SMP** — Protected land claiming, player shops & auctions, balanced jobs, and seasonal crates.
- **Lifesteal SMP** — High-stakes survival where every kill steals a heart, featuring revive beacons, clan alliances, and seasonal wars.
- **BedWars** — Fast tactical 1v1, 2v2, 3v3, and 4v4 rush arenas with clean flag HUD scoreboards and sharp knockback.
- **SkyWars** — Rapid sky-island combat, tiered mid-island chests, and instant rematch queues.

### 5 Upcoming Realms In Development
We are actively building **Duels** (Sword, Axe, UHC, Bridge, BedFight), **Creative Plots**, **SkyBlock**, **Parkour & Events**, and dedicated **PvP** arenas. Cast your vote on the Home page to help decide which realm unlocks first, or share your ideas in \`Upcoming Modes & Ideas\`.

Thanks for being part of Krypton from day one — see you in-game!`,
      createdAt: hoursAgo(18),
      updatedAt: hoursAgo(2),
      views: 684,
      upvotes: 92,
      replies: [
        {
          id: "rep-101",
          author: "Notch",
          rank: "Developer",
          content:
            "Full ViaVersion routing from Java 1.8.9 through 1.21+ is running smoothly, and Duels + PvP arena snapshots are in staging now!",
          createdAt: hoursAgo(14),
          upvotes: 26,
        },
        {
          id: "rep-102",
          author: "Philza",
          rank: "KRYPTON",
          content:
            "Survival land claiming and player warps are super clean, and being able to hop into BedWars from 1.8.9 or 1.21 is awesome.",
          createdAt: hoursAgo(7),
          upvotes: 14,
        },
        {
          id: "rep-103",
          author: "Mumbo",
          rank: "Helper",
          content:
            "If anyone needs help connecting or finding teammates, join our Discord (`discord.gg/aX3AkWYdWs`) — our team is online around the clock.",
          createdAt: hoursAgo(2),
          upvotes: 11,
        },
      ],
    },
    {
      id: "bedwars-1v1-4v4-balance-feedback",
      title: "BedWars (1v1 – 4v4) Shop Pricing & Rush Map Feedback",
      category: "BedWars",
      author: "Notch",
      rank: "Developer",
      tags: ["bedwars", "balance", "maps"],
      official: true,
      pinned: true,
      content: `We are gathering community feedback on our BedWars **1v1, 2v2, 3v3, and 4v4** queues ahead of our upcoming map rotation patch.

### Topics We Would Love Feedback On
- Iron & gold generator pacing on fast 1v1 and 2v2 rush maps.
- Fireball cooldowns and knockback consistency across 1.8 and modern clients.
- Quick-buy defaults and tool upgrade tiers.

Reply below with your Minecraft IGN, favorite format, and any adjustments you want tested.`,
      createdAt: hoursAgo(30),
      updatedAt: hoursAgo(5),
      views: 438,
      upvotes: 57,
      replies: [
        {
          id: "rep-201",
          author: "Technoblade",
          rank: "GOD",
          content:
            "1v1 generator speeds feel right on target. Bumping fireball cost slightly to 45 iron in 4v4 would keep endgame bridge fights cleaner.",
          createdAt: hoursAgo(11),
          upvotes: 19,
        },
        {
          id: "rep-202",
          author: "Dream",
          rank: "MVP",
          content:
            "Love the clean flag scoreboard HUD. Excited for BedFight and FFA PvP!",
          createdAt: hoursAgo(5),
          upvotes: 15,
        },
      ],
    },
    {
      id: "lifesteal-rules-and-season-info",
      title: "Lifesteal SMP — Official Season Rules, Combat Tag & Heart Cap",
      category: "Lifesteal",
      author: "Technoblade",
      rank: "Moderator",
      tags: ["lifesteal", "rules", "clans"],
      official: true,
      content: `Before heading into Lifesteal raids, please review our Season 1 fair-play rules:

- **Maximum Heart Cap:** 20 Hearts per player (extra hearts can be withdrawn as physical items).
- **Combat Tag:** 20 seconds upon hit. Logging out during combat results in immediate elimination and heart drop.
- **Strictly Prohibited:** Unfair client modifications, X-Ray, macros, duping, and real-money trading.
- **Clan Size:** Up to 6 members per clan for KOTH captures and raid wars.

Need to report a rule-breaker? Record a short clip and open a Player Report ticket on the Support page.`,
      createdAt: hoursAgo(44),
      updatedAt: hoursAgo(9),
      views: 402,
      upvotes: 45,
      replies: [
        {
          id: "rep-301",
          author: "ClownPierce",
          rank: "SUPREME",
          content:
            "20-heart cap with craftable revive beacons keeps clan fights intense without locking out new solo players.",
          createdAt: hoursAgo(9),
          upvotes: 18,
        },
      ],
    },
    {
      id: "survival-player-shops-directory",
      title: "Survival SMP — Share Your Player Warps, Shops & Towns",
      category: "Survival",
      author: "Mumbo",
      rank: "Helper",
      tags: ["survival", "shops", "economy"],
      content: `Built a chest shop mall, public farm, or community town on Krypton Survival? Post your \`/pwarp\` name and featured items below so players can visit and trade!`,
      createdAt: hoursAgo(50),
      updatedAt: hoursAgo(8),
      views: 315,
      upvotes: 38,
      replies: [
        {
          id: "rep-501",
          author: "Grian",
          rank: "Builder",
          content:
            "Visit `/pwarp BargeEmporium` for stocked shulker shells, slime blocks, rockets, and Mending books!",
          createdAt: hoursAgo(8),
          upvotes: 12,
        },
      ],
    },
    {
      id: "upcoming-duels-pvp-and-creative-poll",
      title: "Upcoming Realms Discussion: Duels, PvP Arenas & Creative Plots",
      category: "Upcoming Modes & Ideas",
      author: "Grian",
      rank: "Designer",
      tags: ["duels", "pvp", "creative", "skyblock"],
      content: `Our build and engineering teams are actively working on **Duels**, **Creative**, **SkyBlock**, **Parkour & Events**, and **PvP**.

For **Duels** and **PvP**, which kits and FFA arena layouts will your squad play most? And for **Creative**, let us know which plot sizes matter most for monthly build contests!`,
      createdAt: hoursAgo(58),
      updatedAt: hoursAgo(6),
      views: 334,
      upvotes: 67,
      replies: [
        {
          id: "rep-401",
          author: "Philza",
          rank: "KRYPTON",
          content:
            "151x151 mergeable Creative plots with async WorldEdit brushes would be incredible for build contests.",
          createdAt: hoursAgo(16),
          upvotes: 24,
        },
        {
          id: "rep-402",
          author: "Bitzel",
          rank: "MVP",
          content:
            "Bridge + BedFight 2v2 queues plus an instant-respawn FFA PvP warmup arena get my vote!",
          createdAt: hoursAgo(6),
          upvotes: 20,
        },
      ],
    },
    {
      id: "skywars-mid-loot-and-kits-discussion",
      title: "SkyWars Solo & Doubles — Mid-Island Chest Rotation Feedback",
      category: "SkyWars",
      author: "Fruitberries",
      rank: "KRYPTON",
      tags: ["skywars", "islands", "loot"],
      content: `Played 40+ rounds of SkyWars Solo and Doubles today. Instant rematch queueing makes games super brisk, and pearl drops at mid reward aggressive bridging over island camping.`,
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(22),
      views: 219,
      upvotes: 36,
      replies: [],
    },
  ];

  const tickets: SupportTicket[] = [
    {
      id: "#KRYP-1042",
      subject: "SUPREME rank prefix synced in lobby but missing in Survival",
      category: "Store & Purchases",
      ign: "Bitzel",
      discord: "bitzel_mc",
      priority: "High",
      status: "In Progress",
      createdAt: hoursAgo(6),
      updatedAt: hoursAgo(2),
      messages: [
        {
          id: "tmsg-101",
          sender: "Bitzel",
          role: "User",
          content:
            "Hi team, I purchased SUPREME on store.kryptonmc.fun about 15 minutes ago. My gold prefix shows in the Main Lobby and BedWars, but Survival still shows my previous tag.",
          createdAt: hoursAgo(6),
        },
        {
          id: "tmsg-102",
          sender: "Technoblade",
          role: "Staff",
          rank: "Moderator",
          content:
            "Hey Bitzel! Thanks for supporting Krypton Network. We triggered a fresh LuckPerms sync on the Survival node — please relog once and let us know if `[SUPREME]` displays properly now.",
          createdAt: hoursAgo(2),
        },
      ],
    },
    {
      id: "#KRYP-1038",
      subject: "Media rank inquiry & Lifesteal collaboration series",
      category: "Creator / Partner",
      ign: "ClownPierce",
      discord: "clownpierce.yt",
      priority: "Normal",
      status: "Open",
      createdAt: hoursAgo(15),
      updatedAt: hoursAgo(15),
      messages: [
        {
          id: "tmsg-103",
          sender: "ClownPierce",
          role: "User",
          content:
            "Hello! Planning a Lifesteal Season 1 video series on play.kryptonmc.fun and wanted to coordinate with your Media Manager.",
          createdAt: hoursAgo(15),
        },
      ],
    },
    {
      id: "#KRYP-1031",
      subject: "How do I claim an expired auction item in Survival?",
      category: "General Help",
      ign: "Philza",
      discord: "philza_mc",
      priority: "Low",
      status: "Resolved",
      createdAt: hoursAgo(38),
      updatedAt: hoursAgo(30),
      messages: [
        {
          id: "tmsg-104",
          sender: "Philza",
          role: "User",
          content:
            "My enchanted pickaxe listing expired on the Survival auction house while I was offline. Where can I reclaim it?",
          createdAt: hoursAgo(38),
        },
        {
          id: "tmsg-105",
          sender: "Mumbo",
          role: "Staff",
          rank: "Helper",
          content:
            "Run `/ah expired` in Survival to open your collection vault and click the item to return it directly to your inventory!",
          createdAt: hoursAgo(33),
        },
        {
          id: "tmsg-106",
          sender: "Philza",
          role: "User",
          content: "Got it back right away — thank you!",
          createdAt: hoursAgo(30),
        },
      ],
    },
  ];

  return {
    threads,
    tickets,
    applications: [],
    users,
    sessions: [],
    modeVotes: {
      duels: 264,
      creative: 142,
      skyblock: 198,
      "parkour-events": 176,
      pvp: 158,
    },
    broadcast: null,
    staffInvites: [],
    nextTicketNumber: 1043,
    nextAppNumber: 2401,
  };
}

const globalForDb = globalThis as unknown as {
  __kryptonDbCache?: KryptonDb | null;
  __kryptonDbMtime?: number;
  __kryptonWriteQueue?: Promise<void>;
  __kryptonNeonReady?: boolean;
};

function getDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}

function normalizeDb(parsed: Partial<KryptonDb>): KryptonDb {
  const seed = createInitialSeed();
  return {
    threads: parsed.threads ?? seed.threads,
    tickets: parsed.tickets ?? seed.tickets,
    applications: parsed.applications ?? seed.applications,
    users: parsed.users ?? seed.users,
    sessions: parsed.sessions ?? seed.sessions,
    modeVotes: { ...seed.modeVotes, ...(parsed.modeVotes ?? {}) },
    broadcast: parsed.broadcast ?? null,
    staffInvites: parsed.staffInvites ?? [],
    nextTicketNumber: parsed.nextTicketNumber ?? seed.nextTicketNumber,
    nextAppNumber: parsed.nextAppNumber ?? seed.nextAppNumber,
  };
}

async function getNeonSql() {
  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) return null;
  const sql = neon(databaseUrl);
  if (!globalForDb.__kryptonNeonReady) {
    await sql`CREATE TABLE IF NOT EXISTS krypton_store (id TEXT PRIMARY KEY, data JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT NOW())`;
    globalForDb.__kryptonNeonReady = true;
  }
  return sql;
}

async function readDbFromNeon(): Promise<KryptonDb> {
  const sql = await getNeonSql();
  if (!sql) return readDbFromDisk();

  const rows = (await sql`SELECT data FROM krypton_store WHERE id = 'main' LIMIT 1`) as Array<{
    data: Partial<KryptonDb> | string;
  }>;

  if (rows.length > 0 && rows[0]?.data) {
    const raw = rows[0].data;
    const parsed =
      typeof raw === "string"
        ? (JSON.parse(raw) as Partial<KryptonDb>)
        : raw;
    return normalizeDb(parsed);
  }

  const seed = createInitialSeed();
  await sql`INSERT INTO krypton_store (id, data, updated_at) VALUES ('main', ${JSON.stringify(seed)}::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`;
  return seed;
}

async function writeDbToNeon(db: KryptonDb): Promise<void> {
  const sql = await getNeonSql();
  if (!sql) return;
  await sql`INSERT INTO krypton_store (id, data, updated_at) VALUES ('main', ${JSON.stringify(db)}::jsonb, NOW()) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`;
}

async function readDbFromDisk(): Promise<KryptonDb> {
  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    const stat = await fs.stat(DB_PATH);
    if (
      globalForDb.__kryptonDbCache &&
      globalForDb.__kryptonDbMtime === stat.mtimeMs
    ) {
      return structuredClone(globalForDb.__kryptonDbCache);
    }

    const raw = await fs.readFile(DB_PATH, "utf-8");
    if (!raw.trim() && globalForDb.__kryptonDbCache) {
      return structuredClone(globalForDb.__kryptonDbCache);
    }

    const parsed = JSON.parse(raw) as Partial<KryptonDb>;
    const loaded = normalizeDb(parsed);

    globalForDb.__kryptonDbCache = structuredClone(loaded);
    globalForDb.__kryptonDbMtime = stat.mtimeMs;
    return loaded;
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOENT" && globalForDb.__kryptonDbCache) {
      return structuredClone(globalForDb.__kryptonDbCache);
    }

    const seed = createInitialSeed();
    const tmpSeed = `${DB_PATH}.seed-${Date.now()}.tmp`;
    await fs.writeFile(tmpSeed, JSON.stringify(seed, null, 2), "utf-8");
    try {
      await fs.rename(tmpSeed, DB_PATH);
    } catch {
      await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
    }
    const stat = await fs.stat(DB_PATH).catch(() => null);
    globalForDb.__kryptonDbCache = structuredClone(seed);
    globalForDb.__kryptonDbMtime = stat?.mtimeMs ?? Date.now();
    return seed;
  }
}

export async function ensureDb(): Promise<KryptonDb> {
  if (globalForDb.__kryptonWriteQueue) {
    await globalForDb.__kryptonWriteQueue.catch(() => {});
  }
  if (getDatabaseUrl()) {
    return readDbFromNeon();
  }
  return readDbFromDisk();
}

export async function mutateDb<T>(updater: (db: KryptonDb) => T): Promise<T> {
  let out!: T;
  const prevQueue = globalForDb.__kryptonWriteQueue ?? Promise.resolve();

  const nextTask = prevQueue
    .catch(() => {})
    .then(async () => {
      if (getDatabaseUrl()) {
        const db = await readDbFromNeon();
        out = updater(db);
        await writeDbToNeon(db);
        return;
      }

      const db = await readDbFromDisk();
      out = updater(db);
      const serialized = JSON.stringify(db, null, 2);
      const tmpPath = `${DB_PATH}.${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}.tmp`;
      await fs.writeFile(tmpPath, serialized, "utf-8");
      try {
        await fs.rename(tmpPath, DB_PATH);
      } catch {
        await fs.writeFile(DB_PATH, serialized, "utf-8");
        await fs.unlink(tmpPath).catch(() => {});
      }
      const stat = await fs.stat(DB_PATH).catch(() => null);
      globalForDb.__kryptonDbCache = structuredClone(db);
      globalForDb.__kryptonDbMtime = stat?.mtimeMs ?? Date.now();
    });

  globalForDb.__kryptonWriteQueue = nextTask;
  await nextTask;
  return out;
}

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base || "discussion"}-${rand}`;
}

// ================= FORUMS =================
export async function listForumThreads(opts?: {
  category?: string;
  query?: string;
  sort?: "latest" | "upvoted" | "discussed" | "pinned";
}): Promise<ForumThread[]> {
  const db = await ensureDb();
  let items = [...db.threads];

  if (opts?.category && opts.category !== "All") {
    items = items.filter((t) => t.category === opts.category);
  }
  if (opts?.query?.trim()) {
    const q = opts.query.trim().toLowerCase();
    items = items.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.content.toLowerCase().includes(q) ||
        t.author.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }

  if (opts?.sort === "pinned") {
    items = items.filter((t) => t.pinned);
  }

  items.sort((a, b) => {
    if (opts?.sort !== "upvoted" && opts?.sort !== "discussed") {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
    }
    if (opts?.sort === "upvoted") return b.upvotes - a.upvotes;
    if (opts?.sort === "discussed") return b.replies.length - a.replies.length;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return items;
}

export async function getForumThread(
  id: string,
  incrementViews = false
): Promise<ForumThread | null> {
  if (!incrementViews) {
    const db = await ensureDb();
    return db.threads.find((t) => t.id === id) ?? null;
  }
  return mutateDb((db) => {
    const found = db.threads.find((t) => t.id === id);
    if (!found) return null;
    found.views += 1;
    return { ...found };
  });
}

export async function createForumThread(input: {
  title: string;
  category: ForumCategory;
  author: string;
  authorUsername?: string;
  authorAvatarUrl?: string | null;
  rank?: RankId;
  tags?: string[];
  content: string;
}): Promise<ForumThread> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const thread: ForumThread = {
      id: slugify(input.title),
      title: input.title.trim(),
      category: input.category,
      author: input.author.trim() || "Steve",
      authorUsername: input.authorUsername,
      authorAvatarUrl: input.authorAvatarUrl ?? null,
      rank: input.rank || "Member",
      tags: (input.tags ?? [])
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 4),
      content: input.content.trim(),
      createdAt: now,
      updatedAt: now,
      views: 1,
      upvotes: 1,
      replies: [],
    };
    db.threads.unshift(thread);
    return thread;
  });
}

export async function createForumReply(
  threadId: string,
  input: {
    author: string;
    authorUsername?: string;
    authorAvatarUrl?: string | null;
    rank?: RankId;
    content: string;
  }
): Promise<{ reply: ForumReply; thread: ForumThread } | null> {
  return mutateDb((db) => {
    const thread = db.threads.find((t) => t.id === threadId);
    if (!thread) return null;
    const now = new Date().toISOString();
    const reply: ForumReply = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: input.author.trim() || "Steve",
      authorUsername: input.authorUsername,
      authorAvatarUrl: input.authorAvatarUrl ?? null,
      rank: input.rank || "Member",
      content: input.content.trim(),
      createdAt: now,
      upvotes: 1,
    };
    thread.replies.push(reply);
    thread.updatedAt = now;
    return { reply, thread: { ...thread } };
  });
}

export async function patchForumThread(
  threadId: string,
  action:
    | { type: "upvote"; delta: number }
    | { type: "upvoteReply"; replyId: string; delta: number }
): Promise<ForumThread | null> {
  return mutateDb((db) => {
    const thread = db.threads.find((t) => t.id === threadId);
    if (!thread) return null;
    if (action.type === "upvote") {
      thread.upvotes = Math.max(0, thread.upvotes + action.delta);
    } else if (action.type === "upvoteReply") {
      const reply = thread.replies.find((r) => r.id === action.replyId);
      if (reply) {
        reply.upvotes = Math.max(0, reply.upvotes + action.delta);
      }
    }
    return { ...thread };
  });
}

// ================= TICKETS =================
export async function listSupportTickets(): Promise<SupportTicket[]> {
  const db = await ensureDb();
  return [...db.tickets].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getSupportTicket(
  id: string
): Promise<SupportTicket | null> {
  const db = await ensureDb();
  const norm = id.startsWith("#") ? id : `#${id}`;
  return (
    db.tickets.find((t) => t.id.toLowerCase() === norm.toLowerCase()) ?? null
  );
}

export async function createSupportTicket(input: {
  userId?: string;
  username?: string;
  userAvatarUrl?: string | null;
  subject: string;
  category: TicketCategory;
  ign: string;
  discord: string;
  priority: TicketPriority;
  description: string;
  evidenceUrl?: string;
}): Promise<SupportTicket> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const id = `#KRYP-${db.nextTicketNumber++}`;
    const ticket: SupportTicket = {
      id,
      userId: input.userId,
      username: input.username,
      userAvatarUrl: input.userAvatarUrl ?? null,
      subject: input.subject.trim(),
      category: input.category,
      ign: input.ign.trim(),
      discord: input.discord.trim(),
      priority: input.priority,
      status: "Open",
      evidenceUrl: input.evidenceUrl?.trim() || undefined,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: `tmsg-${Date.now()}`,
          sender: input.ign.trim(),
          senderAvatarUrl: input.userAvatarUrl ?? null,
          role: "User",
          content: input.description.trim(),
          createdAt: now,
        },
        {
          id: `tmsg-${Date.now() + 1}`,
          sender: "Mumbo",
          role: "Staff",
          rank: "Helper",
          content: `Ticket ${id} is logged under **${input.category}** (${input.priority} priority). Our support team will reply here shortly — feel free to add extra screenshots or context anytime.`,
          createdAt: now,
        },
      ],
    };
    db.tickets.unshift(ticket);
    return ticket;
  });
}

export async function appendTicketMessage(
  ticketId: string,
  input: {
    sender: string;
    senderAvatarUrl?: string | null;
    content: string;
    role?: "User" | "Staff";
    rank?: RankId;
  }
): Promise<SupportTicket | null> {
  return mutateDb((db) => {
    const norm = ticketId.startsWith("#") ? ticketId : `#${ticketId}`;
    const ticket = db.tickets.find(
      (t) => t.id.toLowerCase() === norm.toLowerCase()
    );
    if (!ticket) return null;
    const now = new Date().toISOString();
    ticket.messages.push({
      id: `tmsg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: input.sender.trim() || ticket.ign,
      senderAvatarUrl: input.senderAvatarUrl ?? null,
      role: input.role === "Staff" ? "Staff" : "User",
      rank: input.rank,
      content: input.content.trim(),
      createdAt: now,
    });
    if (ticket.status === "Resolved") {
      ticket.status = "Open";
    }
    ticket.updatedAt = now;
    return { ...ticket };
  });
}

export async function setSupportTicketStatus(
  ticketId: string,
  status: TicketStatus
): Promise<SupportTicket | null> {
  return mutateDb((db) => {
    const norm = ticketId.startsWith("#") ? ticketId : `#${ticketId}`;
    const ticket = db.tickets.find(
      (t) => t.id.toLowerCase() === norm.toLowerCase()
    );
    if (!ticket) return null;
    ticket.status = status;
    ticket.updatedAt = new Date().toISOString();
    return { ...ticket };
  });
}

// ================= STAFF APPLICATIONS =================
export async function listStaffApplications(): Promise<StaffApplication[]> {
  const db = await ensureDb();
  return db.applications;
}

export async function createStaffApplication(input: {
  userId?: string;
  username?: string;
  roleId: string;
  roleTitle: string;
  department?: StaffDepartment;
  ign: string;
  discord: string;
  age: number;
  timezone: string;
  availability: string;
  experience: string;
  portfolioUrl?: string;
  whyKrypton: string;
  scenarioAnswer: string;
}): Promise<StaffApplication> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const id = `#APP-${db.nextAppNumber++}`;
    const app: StaffApplication = {
      id,
      userId: input.userId,
      username: input.username,
      roleId: input.roleId,
      roleTitle: input.roleTitle,
      department: input.department,
      ign: input.ign.trim(),
      discord: input.discord.trim().toLowerCase(),
      age: input.age,
      timezone: input.timezone.trim(),
      availability: input.availability.trim(),
      experience: input.experience.trim(),
      portfolioUrl: input.portfolioUrl?.trim() || undefined,
      whyKrypton: input.whyKrypton.trim(),
      scenarioAnswer: input.scenarioAnswer.trim(),
      status: "Received",
      createdAt: now,
    };
    db.applications.unshift(app);
    return app;
  });
}

// ================= UPCOMING MODE VOTES =================
export async function getModeVotes(): Promise<Record<string, number>> {
  const db = await ensureDb();
  return { ...db.modeVotes };
}

export async function voteForUpcomingMode(
  modeId: string,
  delta: 1 | -1 = 1
): Promise<Record<string, number>> {
  return mutateDb((db) => {
    const current = db.modeVotes[modeId] ?? 0;
    db.modeVotes[modeId] = Math.max(0, current + delta);
    return { ...db.modeVotes };
  });
}

// ================= USERS & PROFILES =================
export async function findUserByIdentifier(
  identifier: string
): Promise<StoredUser | null> {
  const db = await ensureDb();
  const norm = identifier.trim().toLowerCase();
  return (
    db.users.find(
      (u) => u.email.toLowerCase() === norm || u.username.toLowerCase() === norm
    ) ?? null
  );
}

export async function findUserById(userId: string): Promise<StoredUser | null> {
  const db = await ensureDb();
  return db.users.find((u) => u.id === userId) ?? null;
}

export async function getPublicProfile(
  usernameParam: string
): Promise<PublicProfileData | null> {
  const db = await ensureDb();
  const slug = usernameParam.trim().toLowerCase();
  const user =
    db.users.find(
      (u) =>
        u.username.toLowerCase() === slug ||
        u.displayName.toLowerCase() === slug ||
        u.minecraftIgn.toLowerCase() === slug
    ) ?? null;

  if (!user) {
    // Synthesize a public community profile for known Staff Roster or Forum authors
    const rosterMatch = siteConfig.staffRoster.find(
      (m) => m.ign.toLowerCase() === slug
    );
    const matchingThreads = db.threads.filter(
      (t) =>
        t.authorUsername?.toLowerCase() === slug ||
        t.author.toLowerCase() === slug
    );

    let replyAuthorName: string | null = null;
    let synthReplies = 0;
    let synthUpvotes = matchingThreads.reduce((acc, t) => acc + t.upvotes, 0);

    for (const t of db.threads) {
      for (const r of t.replies) {
        if (
          r.authorUsername?.toLowerCase() === slug ||
          r.author.toLowerCase() === slug
        ) {
          replyAuthorName = replyAuthorName ?? r.author;
          synthReplies += 1;
          synthUpvotes += r.upvotes;
        }
      }
    }

    if (!rosterMatch && matchingThreads.length === 0 && !replyAuthorName) {
      return null;
    }

    const canonicalIgn =
      rosterMatch?.ign ||
      matchingThreads[0]?.author ||
      replyAuthorName ||
      usernameParam;

    const synthRole: UserNetworkRole = rosterMatch
      ? rosterMatch.role === "Owner"
        ? "Owner"
        : "Staff"
      : matchingThreads[0]?.rank &&
        ["KRYPTON", "GOD", "SUPREME", "MVP", "VIP"].includes(
          matchingThreads[0].rank
        )
      ? "VIP"
      : "Member";

    return {
      username: canonicalIgn.toLowerCase(),
      displayName: canonicalIgn,
      avatarUrl: null,
      minecraftIgn: canonicalIgn,
      discordUsername: "",
      bio: rosterMatch
        ? `${rosterMatch.role} on Krypton Network — ${rosterMatch.focus}.`
        : `Active Krypton Network community player on ${siteConfig.serverIp}.`,
      bannerColor: rosterMatch ? "#8B5CF6" : "#00D2FF",
      role: synthRole,
      createdAt:
        matchingThreads[matchingThreads.length - 1]?.createdAt ||
        "2026-01-15T00:00:00.000Z",
      stats: {
        threadsCount: matchingThreads.length,
        repliesCount: synthReplies,
        upvotesReceived: synthUpvotes,
      },
      recentThreads: matchingThreads.slice(0, 10).map((t) => ({
        id: t.id,
        title: t.title,
        category: t.category,
        createdAt: t.createdAt,
        upvotes: t.upvotes,
        repliesCount: t.replies.length,
      })),
    };
  }

  const userThreads = db.threads.filter(
    (t) =>
      t.authorUsername?.toLowerCase() === user.username ||
      t.author.toLowerCase() === user.displayName.toLowerCase() ||
      (user.minecraftIgn &&
        t.author.toLowerCase() === user.minecraftIgn.toLowerCase())
  );

  let repliesCount = 0;
  let upvotesReceived = userThreads.reduce((acc, t) => acc + t.upvotes, 0);

  for (const t of db.threads) {
    for (const r of t.replies) {
      if (
        r.authorUsername?.toLowerCase() === user.username ||
        r.author.toLowerCase() === user.displayName.toLowerCase() ||
        (user.minecraftIgn &&
          r.author.toLowerCase() === user.minecraftIgn.toLowerCase())
      ) {
        repliesCount += 1;
        upvotesReceived += r.upvotes;
      }
    }
  }

  return {
    username: user.username,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    minecraftIgn: user.minecraftIgn,
    discordUsername: user.discordUsername,
    bio: user.bio,
    bannerColor: user.bannerColor,
    role: user.role,
    createdAt: user.createdAt,
    stats: {
      threadsCount: userThreads.length,
      repliesCount,
      upvotesReceived,
    },
    recentThreads: userThreads.slice(0, 10).map((t) => ({
      id: t.id,
      title: t.title,
      category: t.category,
      createdAt: t.createdAt,
      upvotes: t.upvotes,
      repliesCount: t.replies.length,
    })),
  };
}

export async function getUserActivitySummary(user: SafeUser) {
  const db = await ensureDb();
  const threads = db.threads.filter(
    (t) =>
      t.authorUsername === user.username ||
      t.author.toLowerCase() === user.displayName.toLowerCase() ||
      (user.minecraftIgn &&
        t.author.toLowerCase() === user.minecraftIgn.toLowerCase())
  );
  const tickets = db.tickets.filter(
    (t) =>
      t.userId === user.id ||
      t.username === user.username ||
      (user.minecraftIgn &&
        t.ign.toLowerCase() === user.minecraftIgn.toLowerCase())
  );
  const applications = db.applications.filter(
    (a) =>
      a.userId === user.id ||
      a.username === user.username ||
      (user.minecraftIgn &&
        a.ign.toLowerCase() === user.minecraftIgn.toLowerCase())
  );

  let upvotesReceived = threads.reduce((s, t) => s + t.upvotes, 0);
  let repliesCount = 0;
  for (const t of db.threads) {
    for (const r of t.replies) {
      if (
        r.authorUsername === user.username ||
        r.author.toLowerCase() === user.displayName.toLowerCase()
      ) {
        repliesCount += 1;
        upvotesReceived += r.upvotes;
      }
    }
  }

  return {
    stats: {
      threadsCount: threads.length,
      repliesCount,
      upvotesReceived,
      ticketsCount: tickets.length,
      applicationsCount: applications.length,
    },
    threads: threads.slice(0, 10),
    tickets: tickets.slice(0, 10),
    applications: applications.slice(0, 10),
  };
}

export async function createOrLinkOAuthUser(input: {
  provider: AuthProviderType;
  email: string;
  displayName: string;
  preferredUsername?: string;
}): Promise<StoredUser> {
  return mutateDb((db) => {
    const normEmail = input.email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normEmail);
    if (existing) {
      if (!existing.connectedProviders.includes(input.provider)) {
        existing.connectedProviders.push(input.provider);
      }
      return { ...existing };
    }

    const baseSlug = (
      input.preferredUsername ||
      input.displayName ||
      normEmail.split("@")[0]
    )
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 16) || "player";

    let uniqueSlug = baseSlug;
    let counter = 1;
    while (db.users.some((u) => u.username === uniqueSlug)) {
      uniqueSlug = `${baseSlug.slice(0, 13)}${counter++}`;
    }

    const newUser: StoredUser = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      username: uniqueSlug,
      displayName: input.displayName.trim() || uniqueSlug,
      email: normEmail,
      passwordHash: null,
      provider: input.provider,
      connectedProviders: [input.provider],
      avatarUrl: null,
      minecraftIgn: "",
      discordUsername: "",
      bio: "Krypton Network community member.",
      bannerColor: "#00D2FF",
      role: "Member",
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    return { ...newUser };
  });
}

export async function registerCredentialsUser(input: {
  username: string;
  displayName: string;
  email: string;
  passwordHash: string;
  minecraftIgn?: string;
}): Promise<{ user?: StoredUser; error?: string }> {
  return mutateDb((db) => {
    const slug = input.username.trim().toLowerCase();
    const normEmail = input.email.trim().toLowerCase();

    if (db.users.some((u) => u.username === slug)) {
      return { error: "That username is already taken." };
    }
    if (db.users.some((u) => u.email.toLowerCase() === normEmail)) {
      return { error: "An account with that email already exists." };
    }

    const user: StoredUser = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      username: slug,
      displayName: input.displayName.trim() || slug,
      email: normEmail,
      passwordHash: input.passwordHash,
      provider: "credentials",
      connectedProviders: ["credentials"],
      avatarUrl: null,
      minecraftIgn: input.minecraftIgn?.trim() || "",
      discordUsername: "",
      bio: "Krypton Network community member.",
      bannerColor: "#00D2FF",
      role: "Member",
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return { user: { ...user } };
  });
}

export async function updateUserRecord(
  userId: string,
  updates: Partial<
    Pick<
      StoredUser,
      | "displayName"
      | "username"
      | "bio"
      | "minecraftIgn"
      | "discordUsername"
      | "bannerColor"
      | "avatarUrl"
      | "passwordHash"
      | "connectedProviders"
    >
  >
): Promise<{ user?: StoredUser; error?: string }> {
  return mutateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return { error: "User not found." };

    const previousSlug = user.username;

    if (updates.username !== undefined) {
      const nextSlug = updates.username.trim().toLowerCase();
      if (
        nextSlug !== user.username &&
        db.users.some((u) => u.id !== userId && u.username === nextSlug)
      ) {
        return { error: "That username is already taken." };
      }
      user.username = nextSlug;
    }

    if (updates.displayName !== undefined)
      user.displayName = updates.displayName.trim();
    if (updates.bio !== undefined) user.bio = updates.bio.trim().slice(0, 280);
    if (updates.minecraftIgn !== undefined)
      user.minecraftIgn = updates.minecraftIgn.trim();
    if (updates.discordUsername !== undefined)
      user.discordUsername = updates.discordUsername.trim().toLowerCase();
    if (updates.bannerColor !== undefined)
      user.bannerColor = updates.bannerColor;
    if (updates.avatarUrl !== undefined) user.avatarUrl = updates.avatarUrl;
    if (updates.passwordHash !== undefined) {
      user.passwordHash = updates.passwordHash;
      if (!user.connectedProviders.includes("credentials")) {
        user.connectedProviders.push("credentials");
      }
    }
    if (updates.connectedProviders !== undefined) {
      user.connectedProviders = updates.connectedProviders;
    }

    // Sync author avatar & username across existing forum posts & tickets
    for (const thread of db.threads) {
      if (thread.authorUsername === previousSlug) {
        thread.authorUsername = user.username;
        thread.author = user.displayName;
        thread.authorAvatarUrl = user.avatarUrl;
      }
      for (const reply of thread.replies) {
        if (reply.authorUsername === previousSlug) {
          reply.authorUsername = user.username;
          reply.author = user.displayName;
          reply.authorAvatarUrl = user.avatarUrl;
        }
      }
    }
    for (const ticket of db.tickets) {
      if (ticket.userId === user.id) {
        ticket.username = user.username;
        ticket.userAvatarUrl = user.avatarUrl;
      }
    }

    return { user: { ...user } };
  });
}

// ================= SESSIONS =================
export async function createUserSession(
  userId: string,
  token: string,
  daysValid = 30
): Promise<StoredSession> {
  return mutateDb((db) => {
    const now = Date.now();
    // Prune expired sessions opportunistically
    db.sessions = db.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > now
    );
    const session: StoredSession = {
      token,
      userId,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + daysValid * 86400 * 1000).toISOString(),
    };
    db.sessions.push(session);
    return session;
  });
}

export async function getUserBySessionToken(
  token: string
): Promise<StoredUser | null> {
  const db = await ensureDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) return null;
  return db.users.find((u) => u.id === session.userId) ?? null;
}

export async function deleteSessionByToken(token: string): Promise<void> {
  await mutateDb((db) => {
    db.sessions = db.sessions.filter((s) => s.token !== token);
  });
}

// ================= OWNER AUTO-PROVISIONING =================
export async function upsertProvisionedOwner(input: {
  email: string;
  username: string;
  displayName: string;
  passwordHash: string;
  verifyExisting?: (existingHash: string) => boolean;
}): Promise<StoredUser> {
  return mutateDb((db) => {
    const normEmail = input.email.trim().toLowerCase();
    const desiredSlug =
      input.username
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, "")
        .slice(0, 20) || "owner";

    const existingByEmail = db.users.find(
      (u) => u.email.toLowerCase() === normEmail
    );

    const placeholderBySlug = db.users.find(
      (u) =>
        u.username.toLowerCase() === desiredSlug &&
        (u.id === "usr-zxp-owner" || !u.passwordHash)
    );

    if (existingByEmail) {
      existingByEmail.role = "Owner";
      existingByEmail.staffTitle = existingByEmail.staffTitle || "Owner";
      if (!existingByEmail.connectedProviders.includes("credentials")) {
        existingByEmail.connectedProviders.push("credentials");
      }
      if (
        !existingByEmail.passwordHash ||
        (input.verifyExisting &&
          !input.verifyExisting(existingByEmail.passwordHash))
      ) {
        existingByEmail.passwordHash = input.passwordHash;
      }

      // Reclaim desired handle if an unused seeded placeholder holds it (fixes @zxp_gaming1 collision)
      if (
        existingByEmail.username !== desiredSlug &&
        placeholderBySlug &&
        placeholderBySlug.id !== existingByEmail.id
      ) {
        db.users = db.users.filter((u) => u.id !== placeholderBySlug.id);
        existingByEmail.username = desiredSlug;
      }

      return { ...existingByEmail };
    }

    // Merge directly into the seeded placeholder account instead of creating @zxp_gaming1
    if (placeholderBySlug) {
      placeholderBySlug.email = normEmail;
      placeholderBySlug.displayName =
        input.displayName.trim() || placeholderBySlug.displayName;
      placeholderBySlug.minecraftIgn =
        input.displayName.trim() || placeholderBySlug.minecraftIgn;
      placeholderBySlug.passwordHash = input.passwordHash;
      placeholderBySlug.role = "Owner";
      placeholderBySlug.staffTitle = "Owner";
      if (!placeholderBySlug.connectedProviders.includes("credentials")) {
        placeholderBySlug.connectedProviders.push("credentials");
      }
      return { ...placeholderBySlug };
    }

    let uniqueSlug = desiredSlug;
    let counter = 1;
    while (db.users.some((u) => u.username === uniqueSlug)) {
      uniqueSlug = `${desiredSlug.slice(0, 17)}${counter++}`;
    }

    const newOwner: StoredUser = {
      id: `usr-owner-${Date.now()}`,
      username: uniqueSlug,
      displayName: input.displayName.trim() || "ZXP_GAMING",
      email: normEmail,
      passwordHash: input.passwordHash,
      provider: "credentials",
      connectedProviders: ["credentials"],
      avatarUrl: null,
      minecraftIgn: input.displayName.trim() || "ZXP_GAMING",
      discordUsername: "",
      bio: "Founder & Owner of Krypton Network.",
      bannerColor: "#00D2FF",
      role: "Owner",
      staffTitle: "Owner",
      createdAt: new Date().toISOString(),
    };

    db.users.unshift(newOwner);
    return { ...newOwner };
  });
}

// ================= SITE-WIDE BROADCAST BANNER =================
export async function getSiteBroadcast(): Promise<SiteBroadcast | null> {
  const db = await ensureDb();
  return db.broadcast ?? null;
}

export async function setSiteBroadcast(
  broadcast: SiteBroadcast | null
): Promise<SiteBroadcast | null> {
  return mutateDb((db) => {
    db.broadcast = broadcast;
    return db.broadcast;
  });
}

// ================= STAFF MODERATION CONTROLS =================
export async function staffDeleteTicket(ticketId: string): Promise<boolean> {
  return mutateDb((db) => {
    const norm = ticketId.startsWith("#") ? ticketId : `#${ticketId}`;
    const before = db.tickets.length;
    db.tickets = db.tickets.filter(
      (t) => t.id.toLowerCase() !== norm.toLowerCase()
    );
    return db.tickets.length < before;
  });
}

export async function staffModerateThread(
  threadId: string,
  updates: { pinned?: boolean; locked?: boolean; official?: boolean }
): Promise<ForumThread | null> {
  return mutateDb((db) => {
    const thread = db.threads.find((t) => t.id === threadId);
    if (!thread) return null;
    if (updates.pinned !== undefined) thread.pinned = updates.pinned;
    if (updates.locked !== undefined) thread.locked = updates.locked;
    if (updates.official !== undefined) thread.official = updates.official;
    return { ...thread };
  });
}

export async function staffDeleteThread(threadId: string): Promise<boolean> {
  return mutateDb((db) => {
    const before = db.threads.length;
    db.threads = db.threads.filter((t) => t.id !== threadId);
    return db.threads.length < before;
  });
}

export async function staffCreateOfficialAnnouncement(input: {
  title: string;
  content: string;
  author: string;
  authorUsername?: string;
  authorAvatarUrl?: string | null;
  rank: RankId;
  tags?: string[];
}): Promise<ForumThread> {
  return mutateDb((db) => {
    const now = new Date().toISOString();
    const thread: ForumThread = {
      id: slugify(input.title),
      title: input.title.trim(),
      category: "Announcements",
      author: input.author.trim(),
      authorUsername: input.authorUsername,
      authorAvatarUrl: input.authorAvatarUrl ?? null,
      rank: input.rank,
      tags:
        input.tags && input.tags.length > 0
          ? input.tags.map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 4)
          : ["official", "announcement"],
      content: input.content.trim(),
      createdAt: now,
      updatedAt: now,
      pinned: true,
      official: true,
      views: 1,
      upvotes: 1,
      replies: [],
    };
    db.threads.unshift(thread);
    return { ...thread };
  });
}

export async function staffUpdateApplicationStatus(
  appId: string,
  status: StaffApplication["status"]
): Promise<StaffApplication | null> {
  return mutateDb((db) => {
    const norm = appId.startsWith("#") ? appId : `#${appId}`;
    const found = db.applications.find(
      (a) => a.id.toLowerCase() === norm.toLowerCase()
    );
    if (!found) return null;
    found.status = status;
    return { ...found };
  });
}

// ================= STAFF INVITES & ACCESS CONTROL =================
export async function listStaffMembers(): Promise<SafeUser[]> {
  const db = await ensureDb();
  return db.users
    .filter(
      (u) => u.role === "Owner" || u.role === "Admin" || u.role === "Staff"
    )
    .map(toSafeUser);
}

export async function revokeStaffAccess(
  targetUserId: string
): Promise<{ ok: boolean; error?: string }> {
  return mutateDb((db) => {
    const user = db.users.find((u) => u.id === targetUserId);
    if (!user) return { ok: false, error: "User not found." };
    if (user.role === "Owner") {
      return { ok: false, error: "Owner access cannot be revoked." };
    }
    user.role = "Member";
    user.staffTitle = undefined;
    return { ok: true };
  });
}

export async function listStaffInvites(): Promise<StaffInvite[]> {
  const db = await ensureDb();
  return [...db.staffInvites].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createStaffInvite(input: {
  token: string;
  email: string;
  staffTitle: string;
  invitedBy: string;
  invitedByUsername: string;
}): Promise<StaffInvite> {
  return mutateDb((db) => {
    const now = Date.now();
    const normEmail = input.email.trim().toLowerCase();
    // Mark any prior pending invites for the same email as Revoked
    for (const inv of db.staffInvites) {
      if (inv.email.toLowerCase() === normEmail && inv.status === "Pending") {
        inv.status = "Revoked";
      }
    }
    const invite: StaffInvite = {
      id: `inv-${now}-${Math.random().toString(36).slice(2, 6)}`,
      token: input.token,
      email: normEmail,
      staffTitle: input.staffTitle.trim(),
      invitedBy: input.invitedBy,
      invitedByUsername: input.invitedByUsername,
      status: "Pending",
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    db.staffInvites.unshift(invite);
    return { ...invite };
  });
}

export async function findStaffInviteByToken(
  token: string
): Promise<StaffInvite | null> {
  const db = await ensureDb();
  return db.staffInvites.find((i) => i.token === token) ?? null;
}

export async function acceptStaffInviteForUser(
  token: string,
  userId: string
): Promise<{ user?: StoredUser; invite?: StaffInvite; error?: string }> {
  return mutateDb((db) => {
    const invite = db.staffInvites.find((i) => i.token === token);
    if (!invite) return { error: "Invite link not found." };
    if (invite.status !== "Pending") {
      return { error: `This invite has already been ${invite.status.toLowerCase()}.` };
    }
    if (new Date(invite.expiresAt).getTime() <= Date.now()) {
      return { error: "This staff invite has expired." };
    }

    const user = db.users.find((u) => u.id === userId);
    if (!user) return { error: "Account not found." };
    if (user.email.toLowerCase() !== invite.email.toLowerCase()) {
      return {
        error: `This invite was issued for ${invite.email}. Please sign in with that email address.`,
      };
    }

    if (user.role !== "Owner") {
      user.role = "Staff";
    }
    user.staffTitle = invite.staffTitle;
    invite.status = "Accepted";
    invite.acceptedAt = new Date().toISOString();
    invite.acceptedByUserId = user.id;

    return { user: { ...user }, invite: { ...invite } };
  });
}

export async function cancelStaffInvite(inviteId: string): Promise<boolean> {
  return mutateDb((db) => {
    const inv = db.staffInvites.find((i) => i.id === inviteId);
    if (!inv) return false;
    if (inv.status === "Pending") {
      inv.status = "Revoked";
      return true;
    }
    const before = db.staffInvites.length;
    db.staffInvites = db.staffInvites.filter((i) => i.id !== inviteId);
    return db.staffInvites.length < before;
  });
}
