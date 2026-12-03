import type { StaffDepartment, StaffRoleStatus } from "@/types/krypton";

export type ModeStatus = "live" | "upcoming";

export interface GameModeItem {
  id:
    | "survival"
    | "lifesteal"
    | "bedwars"
    | "skywars"
    | "duels"
    | "creative"
    | "skyblock"
    | "parkour-events"
    | "pvp";
  name: string;
  kind: ModeStatus;
  accent: string;
  accentSecondary: string;
  glowRgba: string;
  tagline: string;
  summary: string;
  formats: string[];
  highlights: string[];
  versionRange: string;
  devStage?: "In Active Development" | "Building Arenas" | "In Development" | "Planned";
  devProgress?: number;
}

export interface StoreRankTier {
  id: "mvp" | "supreme" | "god" | "krypton";
  name: "MVP" | "SUPREME" | "GOD" | "KRYPTON";
  badgeText: string;
  tagline: string;
  gradientFrom: string;
  gradientTo: string;
  accent: string;
  glowRgba: string;
  flagship?: boolean;
  mythic?: boolean;
  perks: string[];
  chatPrefixColor: string;
  chatNameColor: string;
  chatMessage: string;
}

export interface StaffRoleSpec {
  id: string;
  title: string;
  shortRole: string;
  department: StaffDepartment;
  status: StaffRoleStatus;
  accent: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  perks: string[];
  needsPortfolio?: boolean;
  portfolioLabel?: string;
  scenarioPrompt: string;
}

export interface FaqEntry {
  id: string;
  category: "Getting Started" | "Store & Ranks" | "Rules & Appeals" | "Staff";
  question: string;
  answer: string;
}

export interface StaffMemberPreview {
  ign: string;
  username?: string;
  role: "Owner" | "Developer" | "Moderator" | "Designer" | "Helper";
  focus: string;
}

/**
 * ============================================================================
 * KRYPTON NETWORK — CENTRALIZED CONFIGURATION
 * Single source of truth for all server addresses, live links, stats & roles.
 * ============================================================================
 */
export const siteConfig = {
  networkName: "Krypton Network",
  shortName: "KryptonMC",
  serverIp: "play.kryptonmc.fun",
  supportedVersions: "Java 1.8 – Latest (1.21+)",
  shortVersions: "Java 1.8 – Latest",

  // Official External Links
  storeUrl: "https://store.kryptonmc.fun",
  discordInviteUrl: "https://discord.gg/aX3AkWYdWs",
  discordInviteCode: "aX3AkWYdWs",
  youtubeChannelUrl:
    "https://youtube.com/@zxpgaming_official?si=erd9zyWQC_L7gWWa",
  youtubeHandle: "@zxpgaming_official",

  // Optional External Staff Application URL override.
  // Keep empty ("") to use the built-in /apply recruitment portal.
  staffApplicationExternalUrl: "",

  // Creator & Founder Identity
  creatorName: "ZXP_GAMING",
  subscriberCountNumber: 70000,
  subscriberCountFull: "70,000+",
  subscriberCountShort: "70K+",

  // Official Support & Contact Email
  contactEmail: "support@kryptonmc.fun",

  // Live Status API source
  mcStatusEndpoint: "https://api.mcsrvstat.us/3/play.kryptonmc.fun",

  // Core & Upcoming Game Modes (9 total: 4 Live + 5 Upcoming including PvP)
  gameModes: [
    {
      id: "survival",
      name: "Survival",
      kind: "live",
      accent: "#2BFF88",
      accentSecondary: "#10B981",
      glowRgba: "rgba(43, 255, 136, 0.32)",
      tagline: "Deep Custom SMP & Player-Driven Economy",
      summary:
        "Build thriving towns and mega-bases in a rich custom Survival world with intuitive land claiming, player-run chest shops, auction markets, balanced jobs, quests, and complete grief protection.",
      formats: [
        "Land Claims",
        "Player Shops & Auctions",
        "Jobs & Quests",
        "Seasonal Crates",
      ],
      highlights: [
        "Land claiming & full grief protection for solo or co-op builds",
        "Player shops, global auctions & balanced job progression",
        "Daily quests, seasonal crates & custom community events",
        "Friendly active community with zero pay-to-win advantages",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
    },
    {
      id: "lifesteal",
      name: "Lifesteal",
      kind: "live",
      accent: "#B91C1C",
      accentSecondary: "#991B1B",
      glowRgba: "rgba(185, 28, 28, 0.48)",
      tagline: "High-Stakes Heart-Stealing Survival SMP",
      summary:
        "Unforgiving survival warfare where every player elimination permanently transfers a heart to the victor. Forge clan alliances, craft hearts and revive beacons, raid rival vaults, and dominate seasonal wars.",
      formats: [
        "Heart Stealing",
        "Clan Raids",
        "Revive Beacons",
        "Combat Tagging",
      ],
      highlights: [
        "Steal a permanent heart on every player kill",
        "Custom heart crafting recipes & teammate revive beacons",
        "Clan alliances, KOTH captures & scheduled raids",
        "Fair anti-combat-log rules & intense seasonal wars",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
    },
    {
      id: "bedwars",
      name: "BedWars",
      kind: "live",
      accent: "#FB923C",
      accentSecondary: "#F97316",
      glowRgba: "rgba(251, 146, 60, 0.36)",
      tagline: "Fast-Paced Tactical Defense & Rush Arenas",
      summary:
        "Coordinate crisp bridge rushes, defend your bed, and outplay rival teams across custom 1v1, 2v2, 3v3, and 4v4 arenas featuring clean flag HUD scoreboards, tuned knockback, and fast matchmaking.",
      formats: ["1v1", "2v2", "3v3", "4v4"],
      highlights: [
        "Dedicated 1v1, 2v2, 3v3 & 4v4 competitive queues",
        "Custom clean flag scoreboard HUD & quick-buy presets",
        "Balanced item shop, team upgrades & crisp knockback physics",
        "Fast matchmaking with seasonal win-streak leaderboards",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
    },
    {
      id: "skywars",
      name: "SkyWars",
      kind: "live",
      accent: "#FFD43B",
      accentSecondary: "#F59E0B",
      glowRgba: "rgba(255, 212, 59, 0.34)",
      tagline: "Rapid Sky-Island Combat & Mid Control",
      summary:
        "Drop onto floating islands, loot starter chests in seconds, bridge aggressively to contest high-tier mid loot, and chain eliminations with instant rematch queues.",
      formats: [
        "Solo Islands",
        "Doubles",
        "Tiered Mid Chests",
        "Instant Rematch",
      ],
      highlights: [
        "Aggressive island rushing & high-stakes void knockback",
        "Tiered mid-island loot rotations that reward active control",
        "Balanced kit & perk progression unlocked through gameplay",
        "Zero-downtime instant rematch queueing",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
    },
    // --- 5 UPCOMING REALMS ---
    {
      id: "duels",
      name: "Duels",
      kind: "upcoming",
      accent: "#00D2FF",
      accentSecondary: "#0284C7",
      glowRgba: "rgba(0, 210, 255, 0.34)",
      tagline: "Ranked & Unranked 1v1 & 2v2 Competitive Ladders",
      summary:
        "Pure head-to-head matchmaking across Sword, Axe, UHC, Bridge, and BedFight ladders with live ELO ratings, party split fights, and instant arena resets.",
      formats: ["Sword", "Axe", "UHC", "Bridge", "BedFight"],
      highlights: [
        "Ranked ELO & unranked 1v1 and 2v2 matchmaking",
        "Sword, Axe, UHC, Bridge & BedFight ladders",
        "Custom kit layout editor & party split matches",
        "Detailed post-match damage & accuracy breakdown",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
      devStage: "In Active Development",
      devProgress: 76,
    },
    {
      id: "creative",
      name: "Creative",
      kind: "upcoming",
      accent: "#FF8A3D",
      accentSecondary: "#EA580C",
      glowRgba: "rgba(255, 138, 61, 0.34)",
      tagline: "Dedicated Plot Worlds, WorldEdit & Build Contests",
      summary:
        "Claim spacious personal or co-op plots with async WorldEdit access, custom head libraries, and monthly community building competitions.",
      formats: ["Large Plots", "WorldEdit", "Build Contests", "Co-op Plots"],
      highlights: [
        "Generous mergeable plots for solo or team projects",
        "Safe async WorldEdit brushes & decoration head database",
        "Monthly themed build contests judged on stream",
        "Lobby spotlight showcases for winning creations",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
      devStage: "Building Arenas",
      devProgress: 54,
    },
    {
      id: "skyblock",
      name: "SkyBlock",
      kind: "upcoming",
      accent: "#38BDF8",
      accentSecondary: "#0EA5E9",
      glowRgba: "rgba(56, 189, 248, 0.34)",
      tagline: "Custom Islands, Minions, Boss Dungeons & Co-op Economy",
      summary:
        "Expand a tiny floating island into an automated sky empire with upgradable minions, co-op island banks, custom boss dungeons, and seasonal island leaderboards.",
      formats: ["Co-op Islands", "Minions", "Boss Dungeons", "Economy"],
      highlights: [
        "Custom island upgrades & smart resource minions",
        "Multi-phase boss dungeons with rare crafting blueprints",
        "Shared co-op profiles, island banks & player bazaar",
        "Seasonal island-value leaderboards",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
      devStage: "Planned",
      devProgress: 32,
    },
    {
      id: "parkour-events",
      name: "Parkour & Events",
      kind: "upcoming",
      accent: "#E83BF5",
      accentSecondary: "#A855F7",
      glowRgba: "rgba(232, 59, 245, 0.35)",
      tagline: "Weekly YouTube Livestream Arenas & Timed Courses",
      summary:
        "Purpose-built event stages for ZXP_GAMING livestreams, 100-player survival challenges, community prize nights, and precision timed parkour courses.",
      formats: [
        "100-Player Challenges",
        "Livestream Arenas",
        "Timed Parkour",
        "Prize Nights",
      ],
      highlights: [
        "Dedicated arenas engineered for 100-player YouTube events",
        "Timed checkpoint parkour courses with millisecond leaderboards",
        "Weekly Discord & livestream community prize tournaments",
        "Built-in spectator camera support during live broadcasts",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
      devStage: "Building Arenas",
      devProgress: 62,
    },
    {
      id: "pvp",
      name: "PvP",
      kind: "upcoming",
      accent: "#4D88FF",
      accentSecondary: "#2563EB",
      glowRgba: "rgba(77, 136, 255, 0.38)",
      tagline: "Pure Skill Combat Arenas, FFA Warmups, Kit PvP & Crisp Hit Registration",
      summary:
        "Dedicated open-combat arenas engineered for mechanical practice — featuring instant-respawn FFA warmup zones, balanced Kit PvP loadouts, killstreak rewards, and finely tuned hit registration across 1.8 and modern combat.",
      formats: ["FFA Warmups", "Kit PvP", "Killstreaks", "1.8 & 1.21+ Combat"],
      highlights: [
        "Open FFA warmup zones with instant respawn & health-on-kill",
        "Curated Kit PvP loadouts with zero pay-to-win stat boosts",
        "Tuned knockback & crisp hit registration via full ViaVersion support",
        "Seasonal killstreak & KDR leaderboards",
      ],
      versionRange: "Java 1.8 – Latest (1.21+)",
      devStage: "In Development",
      devProgress: 48,
    },
  ] as GameModeItem[],

  // Prestige Store Ranks (Exact Left-to-Right Order: MVP -> SUPREME -> GOD -> KRYPTON)
  storeRanks: [
    {
      id: "mvp",
      name: "MVP",
      badgeText: "[MVP]",
      tagline: "Cosmetics, Priority Queue & Lobby Perks",
      gradientFrom: "#38BDF8",
      gradientTo: "#3B82F6",
      accent: "#38BDF8",
      glowRgba: "rgba(56, 189, 248, 0.35)",
      perks: [
        "Colored [MVP] chat & tablist badge",
        "Priority lobby & realm queue access",
        "Lobby flight + signature particle effects",
      ],
      chatPrefixColor: "#38BDF8",
      chatNameColor: "#E2E8F0",
      chatMessage: "Anyone down for 2v2 BedWars rushes? Party is open!",
    },
    {
      id: "supreme",
      name: "SUPREME",
      badgeText: "[SUPREME]",
      tagline: "Extra Homes, Particle Trails & Exclusive Kits",
      gradientFrom: "#FDE047",
      gradientTo: "#F59E0B",
      accent: "#F59E0B",
      glowRgba: "rgba(245, 158, 11, 0.38)",
      perks: [
        "Radiant Gold [SUPREME] prefix across all realms",
        "Expanded Survival homes & player warp slots",
        "Exclusive seasonal particle trails & victory dances",
      ],
      chatPrefixColor: "#FBBF24",
      chatNameColor: "#FEF08A",
      chatMessage: "Just stocked my new enchanted book shop at /pwarp GoldVault!",
    },
    {
      id: "god",
      name: "GOD",
      badgeText: "[GOD]",
      tagline: "Mythic Prestige Tier, All Trails & Priority Access",
      gradientFrom: "#DC2626",
      gradientTo: "#F59E0B",
      accent: "#F97316",
      glowRgba: "rgba(220, 38, 38, 0.44)",
      mythic: true,
      perks: [
        "Mythic [GOD] crimson-gold emblem & join broadcast",
        "Full cosmetic trails, kill effects & high queue priority",
        "Exclusive Discord prestige role & sneak-peek access",
      ],
      chatPrefixColor: "#EF4444",
      chatNameColor: "#FDE047",
      chatMessage: "Lifesteal KOTH starts in 5 minutes — rally at spawn!",
    },
    {
      id: "krypton",
      name: "KRYPTON",
      badgeText: "[KRYPTON]",
      tagline: "Ultimate Network Prestige, Custom Nick, Animated Tags & Max Perks",
      gradientFrom: "#00D2FF",
      gradientTo: "#E83BF5",
      accent: "#00D2FF",
      glowRgba: "rgba(232, 59, 245, 0.46)",
      flagship: true,
      perks: [
        "Ultimate [KRYPTON] holographic badge & animated chat tags",
        "Custom /nick access, every cosmetic & top queue priority",
        "Monthly bonus crate bundles + VIP event priority",
      ],
      chatPrefixColor: "#00D2FF",
      chatNameColor: "#F5D0FE",
      chatMessage: "GG everyone! Ready for the next BedWars match?",
    },
  ] as StoreRankTier[],

  // Active Staff Roster preview (valid Minecraft skins so avatars are crisp)
  staffRoster: [
    {
      ign: "ZXP_GAMING",
      username: "zxp_gaming",
      role: "Owner",
      focus: "Founder, Vision & Creator Events",
    },
    {
      ign: "Notch",
      role: "Developer",
      focus: "Core Systems, BedWars & Velocity",
    },
    {
      ign: "Technoblade",
      role: "Moderator",
      focus: "Appeals, Fair Play & Moderation",
    },
    {
      ign: "Grian",
      role: "Designer",
      focus: "Visual Identity, Maps & Builds",
    },
    {
      ign: "Mumbo",
      role: "Helper",
      focus: "Player Support & Discord Helpdesk",
    },
  ] as StaffMemberPreview[],

  // STREAMLINED 11 FOCUSED ROLES ACROSS 4 DEPARTMENTS (/apply)
  staffRoles: [
    // --- Moderation & Support (3) ---
    {
      id: "helper",
      title: "Helper",
      shortRole: "HELPER",
      department: "Moderation & Support",
      status: "OPEN",
      accent: "#38BDF8",
      summary:
        "Frontline player guidance, answering questions in-game & Discord, and welcoming newcomers to Krypton Network.",
      responsibilities: [
        "Welcome new players and answer gameplay questions across lobbies and Discord.",
        "Keep public chat friendly, respectful, and free from spam.",
        "Guide players on land claims, BedWars queues, and opening support tickets.",
        "Escalate serious rule violations with clear context to Moderators.",
      ],
      requirements: [
        "Minimum age 14+ with clear, polite written English.",
        "5+ hours weekly activity across Minecraft and Discord.",
        "Clean punishment record and calm temperament under pressure.",
      ],
      perks: [
        "Official Sky-Blue [HELPER] rank in-game & Discord",
        "Direct mentorship pathway to Moderator",
        "Early test access to upcoming modes",
      ],
      scenarioPrompt:
        "A brand-new player is confused about how Survival land claiming works while two regulars are arguing loudly in public chat. Walk us through how you assist the new player and calm down chat.",
    },
    {
      id: "moderator",
      title: "Moderator",
      shortRole: "MOD",
      department: "Moderation & Support",
      status: "OPEN",
      accent: "#22C55E",
      summary:
        "Active chat and gameplay moderation — investigating player reports, verifying anti-cheat alerts, and handling appeals.",
      responsibilities: [
        "Respond promptly to in-game /report alerts across Survival, Lifesteal, BedWars, and SkyWars.",
        "Record clear clip evidence before issuing mutes or gameplay bans.",
        "Review ban appeals objectively and resolve escalated player disputes.",
      ],
      requirements: [
        "Minimum age 15+ with solid understanding of Minecraft combat & fair-play rules.",
        "Capable of recording 60fps screen clips (OBS, Medal, or ShadowPlay) for evidence.",
        "10+ hours weekly commitment and active Discord communication.",
      ],
      perks: [
        "Official Emerald [MOD] rank & full moderation toolkit",
        "Priority coordination role during ZXP_GAMING live events",
        "Cosmetic perks across all live realms",
      ],
      scenarioPrompt:
        "Three players accuse a Lifesteal participant of using reach hacks during a raid, while the suspect claims high latency. Explain the exact steps and checks you perform before deciding on a punishment.",
    },
    {
      id: "support-team",
      title: "Support Team",
      shortRole: "SUPPORT",
      department: "Moderation & Support",
      status: "OPEN",
      accent: "#F59E0B",
      summary:
        "Dedicated Discord & Web ticket specialist resolving player questions, store rank inquiries, and bug report triage.",
      responsibilities: [
        "Respond swiftly and empathetically to Support Portal and Discord tickets.",
        "Verify store delivery questions and escalate transaction IDs cleanly.",
        "Organize reproducible bug reports so Developers can patch issues fast.",
      ],
      requirements: [
        "Minimum age 15+ with crisp, patient written communication.",
        "Detail-oriented mindset and familiarity with Krypton's realms & FAQ.",
        "Consistent daily check-in availability for ticket responses.",
      ],
      perks: [
        "Official Warm-Orange [SUPPORT] badge across Discord, Forums & In-Game",
        "Direct collaboration with Moderation & Development teams",
        "Store cosmetic perks & community recognition",
      ],
      scenarioPrompt:
        "A player opens an urgent ticket upset that their newly purchased SUPREME rank hasn't shown up in Survival after 15 minutes. Walk us through your exact response and verification checklist.",
    },

    // --- Community & Events (3) ---
    {
      id: "chat-activator",
      title: "Chat Activator",
      shortRole: "CHAT ACTIVATOR",
      department: "Community & Events",
      status: "OPEN",
      accent: "#06B6D4",
      summary:
        "Keeping Discord and in-game chat lively, sparking fun discussions, welcoming newcomers, and hosting mini chat games.",
      responsibilities: [
        "Spark genuine, welcoming conversations during quiet and peak hours.",
        "Greet new Discord members and help solo players find BedWars or Survival friends.",
        "Run quick trivia, word scrambles, or daily prompts without spamming.",
      ],
      requirements: [
        "Friendly, energetic personality with natural social awareness.",
        "Active daily in the Krypton Network Discord community.",
        "Clean chat history and positive attitude toward all players.",
      ],
      perks: [
        "Official Cyan [CHAT ACTIVATOR] Discord & community role",
        "Pathway to Chat Manager & Event Host roles",
        "Special cosmetic flair & giveaway hosting perks",
      ],
      scenarioPrompt:
        "General chat in Discord has been quiet for an hour, and two new members just joined asking what modes people play most. Explain how you welcome them and spark an engaging conversation.",
    },
    {
      id: "chat-manager",
      title: "Chat Manager",
      shortRole: "CHAT MANAGER",
      department: "Community & Events",
      status: "OPEN",
      accent: "#6366F1",
      summary:
        "Overseeing overall chat health, coordinating the Chat Activator roster, and organizing daily community discussions.",
      responsibilities: [
        "Onboard, mentor, and schedule Chat Activators across global timezones.",
        "Plan daily discussion topics, community polls, and mini game nights.",
        "Partner with Moderators to keep chat upbeat, inclusive, and drama-free.",
      ],
      requirements: [
        "Minimum age 15+ with community engagement or moderation background.",
        "Strong organizational habits and upbeat leadership style.",
        "Consistent daily presence on Discord.",
      ],
      perks: [
        "Official Indigo [CHAT MANAGER] leadership role",
        "Direct input on Discord channels & community events",
        "In-game cosmetic perks",
      ],
      scenarioPrompt:
        "Explain how you would organize a weekly rotation for 5 Chat Activators across different timezones so conversations stay lively and authentic without feeling spammy.",
    },
    {
      id: "community-manager",
      title: "Community Manager",
      shortRole: "COMMUNITY MGR",
      department: "Community & Events",
      status: "SELECTIVE",
      accent: "#A855F7",
      summary:
        "Leading community growth, coordinating weekend events, giveaways, roadmap polls, and player engagement initiatives.",
      responsibilities: [
        "Plan and execute weekend tournaments, Discord stage nights, and seasonal giveaways.",
        "Synthesize player feedback from Forums and Discord into clear action items.",
        "Oversee Chat Managers and community engagement milestones.",
      ],
      requirements: [
        "Minimum age 17+ with proven community management experience in gaming.",
        "Excellent copywriting skills for announcements, changelogs, and polls.",
        "Comfortable hosting live voice events for 50–100+ players.",
      ],
      perks: [
        "Senior Electric-Purple [COMMUNITY MGR] leadership badge",
        "Direct strategy collaboration with Founder ZXP_GAMING",
        "Full network perks & event prize support",
      ],
      scenarioPrompt:
        "Outline a two-week community event and announcement plan to build hype ahead of our upcoming Duels and PvP releases while keeping current Survival and BedWars players engaged.",
    },

    // --- Development (1) ---
    {
      id: "developer",
      title: "Developer",
      shortRole: "DEVELOPER",
      department: "Development",
      status: "OPEN",
      accent: "#22D3EE",
      summary:
        "Engineering custom Paper & Velocity Java plugins, Survival/Lifesteal/BedWars gameplay systems, and Discord/web integrations.",
      responsibilities: [
        "Design and ship clean, maintainable Java plugins for Paper and Velocity proxies.",
        "Build core systems for upcoming Duels queues, PvP arenas, SkyBlock, and live events.",
        "Profile server performance and integrate cross-server data sync via SQL/Redis.",
      ],
      requirements: [
        "Strong Java proficiency and hands-on Paper/Spigot/Velocity API portfolio.",
        "Experience with SQL/Redis async persistence, Git workflows, and Maven/Gradle.",
        "Security-conscious coding practices and clear technical communication.",
      ],
      perks: [
        "Official Bright-Cyan [DEV] badge & staging/repo access",
        "High-impact engineering credits across Krypton realms",
        "Paid milestone opportunities on major systems",
      ],
      needsPortfolio: true,
      portfolioLabel: "GitHub / Modrinth / SpigotMC Portfolio URL *",
      scenarioPrompt:
        "We are building cross-lobby 1v1 and 2v2 party matchmaking for Duels with instant arena resets and zero main-thread lag spikes. Walk us through how you would architect arena snapshots, async data saving, and teleportation.",
    },

    // --- Creative & Media (4) ---
    {
      id: "designer",
      title: "Designer",
      shortRole: "DESIGNER",
      department: "Creative & Media",
      status: "OPEN",
      accent: "#EC4899",
      summary:
        "Crafting Discord banners, YouTube & event thumbnails, store rank icons, and crisp promotional visuals.",
      responsibilities: [
        "Design eye-catching graphics for patch notes, tournaments, and Discord announcements.",
        "Create clean custom icons, rank emblems, and store visuals.",
        "Collaborate with Builders and Media creators on cohesive seasonal themes.",
      ],
      requirements: [
        "Portfolio showcasing clean graphic design, Minecraft 3D renders, or UI/icon art.",
        "Proficiency in Photoshop, Figma, Illustrator, Blender, or Blockbench.",
        "Strong sense of typography, contrast, and clean composition.",
      ],
      perks: [
        "Official Hot-Pink [DESIGNER] badge & public artwork credits",
        "Featured visibility across a 70K+ creator ecosystem",
        "Commission opportunities on seasonal bundles",
      ],
      needsPortfolio: true,
      portfolioLabel: "Design Portfolio URL (Behance, Dribbble, Drive, Imgur) *",
      scenarioPrompt:
        "Describe how you would design a launch graphic for Krypton's Lifesteal SMP (dark-crimson theme) so the server IP and season launch details stay instantly readable on both desktop and mobile screens.",
    },
    {
      id: "builder",
      title: "Builder",
      shortRole: "BUILDER",
      department: "Creative & Media",
      status: "OPEN",
      accent: "#FBBF24",
      summary:
        "Designing playable, unforgettable BedWars arenas, Lifesteal spawns, Survival hubs, Duels maps, and event stages.",
      responsibilities: [
        "Build balanced, rush-friendly BedWars (1v1–4v4) and SkyWars island maps.",
        "Construct upcoming Duels & PvP arenas, Lifesteal KOTH zones, and lobby hubs.",
        "Iterate with competitive testers to ensure smooth movement and clean sightlines.",
      ],
      requirements: [
        "Portfolio of 3+ original Minecraft builds (screenshots or renders).",
        "Proficiency with Axiom, FAWE / WorldEdit, VoxelSniper, or Arceon.",
        "100% original craftsmanship — zero ripped or downloaded schematics.",
      ],
      perks: [
        "Official Amber [BUILDER] badge + dedicated private build server",
        "In-game map builder credits seen by every player",
        "Commission opportunities for seasonal map packs",
      ],
      needsPortfolio: true,
      portfolioLabel: "Build Portfolio URL (Imgur, PlanetMinecraft, Drive) *",
      scenarioPrompt:
        "Explain what makes a 2v2 BedWars map genuinely enjoyable for fast rushers while still looking visually memorable and avoiding awkward block traps.",
    },
    {
      id: "media",
      title: "Media / Content Creator",
      shortRole: "MEDIA",
      department: "Creative & Media",
      status: "OPEN",
      accent: "#E83BF5",
      summary:
        "YouTubers, TikTokers, and Streamers producing entertaining KryptonMC videos, Shorts, challenges, and livestreams.",
      responsibilities: [
        "Create authentic videos, Shorts, or livestreams filmed on play.kryptonmc.fun.",
        "Display the server IP clearly in descriptions, pinned comments, or stream overlays.",
        "Engage positively with viewers in-game and uphold fair-play rules.",
      ],
      requirements: [
        "Active YouTube (1,000+ subs), TikTok (2,500+ followers), or Twitch channel with genuine engagement.",
        "Clean content quality and real viewership (zero botted metrics).",
        "At least 1 recent Minecraft video or stream on your channel.",
      ],
      perks: [
        "Official Neon-Magenta [MEDIA] rank with /nick & full cosmetics",
        "Dedicated showcase promotion inside Krypton Discord",
        "Invites to ZXP_GAMING creator collaborations & viewer rank giveaways",
      ],
      needsPortfolio: true,
      portfolioLabel: "YouTube / TikTok / Twitch Channel URL *",
      scenarioPrompt:
        "Pitch one original high-retention video, Short series, or livestream challenge you would love to film on Krypton Network (Survival, Lifesteal, BedWars, or SkyWars).",
    },
    {
      id: "media-manager",
      title: "Media Manager",
      shortRole: "MEDIA MGR",
      department: "Creative & Media",
      status: "SELECTIVE",
      accent: "#EF4444",
      summary:
        "Managing creator partnerships, scouting YouTubers & TikTokers, reviewing Media applications, and coordinating creator events.",
      responsibilities: [
        "Review incoming [MEDIA] applications and verify authentic engagement metrics.",
        "Scout and onboard promising Minecraft/gaming creators on YouTube and TikTok.",
        "Coordinate creator tournaments, promo campaigns, and group recording sessions.",
      ],
      requirements: [
        "Minimum age 16+ with creator outreach, talent management, or marketing experience.",
        "Sharp eye for spotting genuine community engagement vs inflated social metrics.",
        "Organized communication and relationship-building skills.",
      ],
      perks: [
        "Official Crimson [MEDIA MGR] leadership role",
        "Direct collaboration with ZXP_GAMING on creator events",
        "Full network perks & giveaway codes for partner campaigns",
      ],
      needsPortfolio: true,
      portfolioLabel: "Social / Creator Management Portfolio or Channel URL *",
      scenarioPrompt:
        "Explain how you evaluate whether a 15K-follower TikTok or YouTube Shorts creator will genuinely bring active players onto play.kryptonmc.fun rather than passive views.",
    },
  ] as StaffRoleSpec[],

  // Clean 11-Role Career Growth Tracks (/apply)
  progressionTracks: [
    {
      name: "Moderation & Support Growth",
      steps: [
        { label: "Helper", color: "#38BDF8" },
        { label: "Support Team", color: "#F59E0B" },
        { label: "Moderator", color: "#22C55E" },
      ],
    },
    {
      name: "Community & Events Path",
      steps: [
        { label: "Chat Activator", color: "#06B6D4" },
        { label: "Chat Manager", color: "#6366F1" },
        { label: "Community Manager", color: "#A855F7" },
      ],
    },
    {
      name: "Technical, Creative & Media Specialists",
      steps: [
        { label: "Developer", color: "#22D3EE" },
        { label: "Designer", color: "#EC4899" },
        { label: "Builder", color: "#FBBF24" },
        { label: "Media / Content Creator", color: "#E83BF5" },
        { label: "Media Manager", color: "#EF4444" },
      ],
    },
  ],

  // Categorized FAQs (/support)
  faqs: [
    {
      id: "join-java",
      category: "Getting Started",
      question: "How do I connect to Krypton Network?",
      answer:
        "Open Minecraft Java Edition (any version from 1.8 up to the latest 1.21+ release), click Multiplayer → Add Server, enter 'Krypton Network' as the name and 'play.kryptonmc.fun' as the Server Address, then click Done and join.",
    },
    {
      id: "supported-versions",
      category: "Getting Started",
      question: "Which Minecraft versions and clients are supported?",
      answer:
        "Thanks to full ViaVersion compatibility, you can join play.kryptonmc.fun on Java 1.8 – Latest (1.21+). Clients such as Lunar Client, Feather, Badlion, Sodium, and OptiFine are completely allowed as long as no unfair cheats or macros are enabled.",
    },
    {
      id: "store-delivery",
      category: "Store & Ranks",
      question: "How fast do MVP, SUPREME, GOD, or KRYPTON ranks arrive?",
      answer:
        "Purchases from store.kryptonmc.fun are delivered automatically in-game within 1 to 5 minutes. Make sure your Minecraft IGN was typed accurately. If anything takes longer than 15 minutes, open a 'Store & Purchases' ticket or email support@kryptonmc.fun.",
    },
    {
      id: "p2w-policy",
      category: "Store & Ranks",
      question: "Is Krypton Network pay-to-win?",
      answer:
        "No. Store ranks focus on cosmetics, chat flair, quality-of-life conveniences, and funding dedicated low-latency hardware — never unfair combat advantages in Survival, Lifesteal, BedWars, or SkyWars.",
    },
    {
      id: "ban-appeal",
      category: "Rules & Appeals",
      question: "How do I appeal a ban or mute?",
      answer:
        "Click 'Ban / Mute Appeal' in the Support triage grid above and provide your exact Minecraft IGN, Discord username, and an honest explanation. Our Moderation team reviews every appeal impartially.",
    },
    {
      id: "report-cheater",
      category: "Rules & Appeals",
      question: "How should I report a rule-breaker or bug?",
      answer:
        "In-game, run /report <player> to alert online staff immediately. If you recorded clip proof or discovered a bug, submit a 'Player Report' or 'Bug Report' ticket here with an https:// video link.",
    },
    {
      id: "apply-staff",
      category: "Staff",
      question: "How do I apply for Staff, Developer, Builder, or Media?",
      answer:
        "Visit our Recruitment Portal at /apply to browse our 11 focused roles across Moderation & Support, Community & Events, Development, and Creative & Media, inspect requirements, and submit your application.",
    },
  ] as FaqEntry[],

  // About Page Roadmap Timeline
  roadmap: [
    {
      phase: "Phase 01",
      title: "Building ZXP_GAMING",
      status: "Completed",
      description:
        "Grew an engaged gaming audience past 70,000+ YouTube subscribers through energetic Minecraft challenges, Roblox videos, and interactive livestreams.",
    },
    {
      phase: "Phase 02",
      title: "Official Discord Hub",
      status: "Completed",
      description:
        "Launched the Krypton Network Discord server where thousands of members team up, vote on features, enter weekly giveaways, and chat daily.",
    },
    {
      phase: "Phase 03",
      title: "Core Realms Launch",
      status: "Live Now",
      description:
        "Opened play.kryptonmc.fun with four core realms — Survival SMP, Lifesteal SMP, BedWars (1v1–4v4), and SkyWars — with Java 1.8 to Latest (1.21+) support.",
    },
    {
      phase: "Phase 04",
      title: "Next Wave: Duels, Creative, SkyBlock, Events & PvP",
      status: "In Progress",
      description:
        "Expanding the network with ranked 1v1/2v2 Duels, WorldEdit Creative plots, custom SkyBlock islands, 100-player YouTube event arenas, and dedicated PvP.",
    },
  ],

  // Core Network Principles
  principles: [
    {
      index: "01",
      title: "Zero Pay-To-Win",
      body: "Store ranks keep dedicated hardware online and unlock great cosmetics — they never sell unfair combat power or break competitive balance.",
    },
    {
      index: "02",
      title: "Java 1.8 – Latest Support",
      body: "Full ViaVersion compatibility lets players join seamlessly from classic 1.8.9 through the newest 1.21+ releases with responsive hit registration.",
    },
    {
      index: "03",
      title: "Active & Fair Staff",
      body: "Every punishment requires verifiable evidence, every appeal receives an impartial review, and every player is treated with respect.",
    },
    {
      index: "04",
      title: "Built With The Community",
      body: "Mode votes, forum threads, and Discord polls directly decide which updates, arenas, and upcoming realms release next.",
    },
  ],
};
