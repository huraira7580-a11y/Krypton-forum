export type RankId =
  | "Owner"
  | "Developer"
  | "Moderator"
  | "Support"
  | "Helper"
  | "Designer"
  | "Builder"
  | "Media"
  | "KRYPTON"
  | "GOD"
  | "SUPREME"
  | "MVP"
  | "VIP"
  | "Member"
  | "Player";

export type ForumCategory =
  | "Announcements"
  | "Survival"
  | "Lifesteal"
  | "BedWars"
  | "SkyWars"
  | "Upcoming Modes & Ideas"
  | "Player & Bug Reports"
  | "Off-Topic";

export interface ForumReply {
  id: string;
  author: string;
  authorUsername?: string;
  authorAvatarUrl?: string | null;
  rank: RankId;
  content: string;
  createdAt: string;
  upvotes: number;
}

export interface ForumThread {
  id: string;
  title: string;
  category: ForumCategory;
  author: string;
  authorUsername?: string;
  authorAvatarUrl?: string | null;
  rank: RankId;
  tags: string[];
  content: string;
  createdAt: string;
  updatedAt: string;
  pinned?: boolean;
  locked?: boolean;
  official?: boolean;
  views: number;
  upvotes: number;
  replies: ForumReply[];
}

export type TicketCategory =
  | "Store & Purchases"
  | "Ban / Mute Appeal"
  | "Bug Report"
  | "Player Report"
  | "Creator / Partner"
  | "General Help";

export type TicketPriority = "Low" | "Normal" | "High" | "Urgent";
export type TicketStatus = "Open" | "In Progress" | "Resolved";

export interface TicketMessage {
  id: string;
  sender: string;
  senderAvatarUrl?: string | null;
  role: "User" | "Staff";
  rank?: RankId;
  content: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string; // e.g., #KRYP-1042
  userId?: string;
  username?: string;
  userAvatarUrl?: string | null;
  subject: string;
  category: TicketCategory;
  ign: string;
  discord: string;
  priority: TicketPriority;
  status: TicketStatus;
  evidenceUrl?: string;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
}

export type StaffDepartment =
  | "Moderation & Support"
  | "Community & Events"
  | "Development"
  | "Creative & Media";

export type StaffRoleStatus = "OPEN" | "SELECTIVE";

export interface StaffApplication {
  id: string; // e.g., #APP-2401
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
  status: "Received" | "Under Review" | "Accepted" | "Rejected";
  createdAt: string;
}

// ================= USER & AUTH TYPES =================
export type AuthProviderType = "credentials" | "google" | "github";
export type UserNetworkRole = "Member" | "VIP" | "Staff" | "Admin" | "Owner";

export interface StoredUser {
  id: string;
  username: string; // lowercase unique slug
  displayName: string;
  email: string;
  passwordHash: string | null; // salted scrypt hash ("salt:hash") or null if OAuth-only
  provider: AuthProviderType;
  connectedProviders: AuthProviderType[];
  avatarUrl: string | null;
  minecraftIgn: string;
  discordUsername: string;
  bio: string;
  bannerColor: string;
  role: UserNetworkRole;
  staffTitle?: string;
  createdAt: string;
}

export type SafeUser = Omit<StoredUser, "passwordHash">;

export interface PublicProfileData {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  minecraftIgn: string;
  discordUsername: string;
  bio: string;
  bannerColor: string;
  role: UserNetworkRole;
  createdAt: string;
  stats: {
    threadsCount: number;
    repliesCount: number;
    upvotesReceived: number;
  };
  recentThreads: Array<{
    id: string;
    title: string;
    category: ForumCategory;
    createdAt: string;
    upvotes: number;
    repliesCount: number;
  }>;
}

export interface StoredSession {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export interface SiteBroadcast {
  id: string;
  message: string;
  badge?: string;
  linkUrl?: string;
  linkLabel?: string;
  author: string;
  authorRole: UserNetworkRole;
  updatedAt: string;
}

export interface StaffInvite {
  id: string;
  token: string;
  email: string;
  staffTitle: string;
  invitedBy: string;
  invitedByUsername: string;
  status: "Pending" | "Accepted" | "Revoked";
  createdAt: string;
  expiresAt: string;
  acceptedAt?: string;
  acceptedByUserId?: string;
}

export interface KryptonDb {
  threads: ForumThread[];
  tickets: SupportTicket[];
  applications: StaffApplication[];
  users: StoredUser[];
  sessions: StoredSession[];
  modeVotes: Record<string, number>;
  broadcast: SiteBroadcast | null;
  staffInvites: StaffInvite[];
  nextTicketNumber: number;
  nextAppNumber: number;
}

export interface LiveServerStatusData {
  online: boolean;
  ip: string;
  players: {
    online: number;
    max: number;
    list: string[];
  };
  version: string;
  motd: {
    clean: string[];
    html: string[];
    raw: string[];
  };
  icon: string | null;
  latencyMs: number | null;
  checkedAt: string;
  reachable: boolean;
}

export interface LiveDiscordData {
  live: boolean;
  guildName: string;
  memberCount: number | null;
  onlineCount: number | null;
  guildIcon: string | null;
  inviteUrl: string;
  checkedAt: string;
}

export interface YouTubeVideoItem {
  videoId: string;
  title: string;
  published: string;
  thumbnail: string;
  url: string;
}

export interface LiveYouTubeData {
  live: boolean;
  channelId: string | null;
  channelUrl: string;
  handle: string;
  videos: YouTubeVideoItem[];
  checkedAt: string;
}
