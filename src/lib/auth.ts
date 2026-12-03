import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createUserSession,
  deleteSessionByToken,
  getUserBySessionToken,
  toSafeUser,
  upsertProvisionedOwner,
} from "@/lib/db";
import type { RankId, SafeUser, UserNetworkRole } from "@/types/krypton";

export const SESSION_COOKIE_NAME = "krypton_session";
const THIRTY_DAYS_SEC = 30 * 24 * 60 * 60;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function isStaffRole(role?: UserNetworkRole | null): boolean {
  return role === "Owner" || role === "Staff" || role === "Admin";
}

export function isOwnerRole(role?: UserNetworkRole | null): boolean {
  return role === "Owner";
}

const globalForOwner = globalThis as unknown as {
  __kryptonOwnerProvisionKey?: string;
};

/**
 * Automatically ensures the Owner account defined by OWNER_EMAIL & OWNER_PASSWORD
 * in `.env.local` exists in `data/db.json` with role "Owner" and salted scrypt hash.
 * Never exposes OWNER_PASSWORD to the client.
 */
export async function ensureOwnerProvisioned(): Promise<void> {
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const ownerPassword = process.env.OWNER_PASSWORD;
  const ownerUsername =
    process.env.OWNER_USERNAME?.trim() || "ZXP_GAMING";

  if (!ownerEmail || !ownerPassword) return;

  const key = `${ownerEmail}|${ownerUsername}|${ownerPassword.length}`;
  if (globalForOwner.__kryptonOwnerProvisionKey === key) return;

  try {
    await upsertProvisionedOwner({
      email: ownerEmail,
      username: ownerUsername,
      displayName: ownerUsername,
      passwordHash: hashPassword(ownerPassword),
      verifyExisting: (existingHash) =>
        verifyPassword(ownerPassword, existingHash),
    });
    globalForOwner.__kryptonOwnerProvisionKey = key;
  } catch {
    // Non-fatal: retry on next auth call
  }
}

export async function issueSessionForUser(
  response: NextResponse,
  userId: string,
  rememberMe = true
): Promise<void> {
  const token = generateSessionToken();
  await createUserSession(userId, token, rememberMe ? 30 : 2);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(rememberMe ? { maxAge: THIRTY_DAYS_SEC } : {}),
  });
}

export async function clearSessionCookie(
  response: NextResponse
): Promise<void> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (existing) {
    await deleteSessionByToken(existing);
  }
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  try {
    await ensureOwnerProvisioned();
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const stored = await getUserBySessionToken(token);
    return stored ? toSafeUser(stored) : null;
  } catch {
    return null;
  }
}

export async function requireStaffUser(): Promise<
  { user: SafeUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Authentication required." },
        { status: 403 }
      ),
    };
  }
  if (!isStaffRole(user.role)) {
    return {
      error: NextResponse.json(
        { error: "Staff or Owner privileges required." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function requireOwnerUser(): Promise<
  { user: SafeUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user || !isOwnerRole(user.role)) {
    return {
      error: NextResponse.json(
        { error: "Owner privileges required." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export function mapUserRoleToForumRank(role: UserNetworkRole): RankId {
  switch (role) {
    case "Owner":
      return "Owner";
    case "Admin":
    case "Staff":
      return "Moderator";
    case "VIP":
      return "KRYPTON";
    default:
      return "Member";
  }
}
