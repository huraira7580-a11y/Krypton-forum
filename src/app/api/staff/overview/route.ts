import { NextResponse } from "next/server";
import { isOwnerRole, requireStaffUser } from "@/lib/auth";
import {
  getSiteBroadcast,
  listForumThreads,
  listStaffApplications,
  listStaffInvites,
  listStaffMembers,
  listSupportTickets,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  const [tickets, threads, applications, broadcast, staffMembers] =
    await Promise.all([
      listSupportTickets(),
      listForumThreads(),
      listStaffApplications(),
      getSiteBroadcast(),
      listStaffMembers(),
    ]);

  const owner = isOwnerRole(auth.user.role);
  const invites = owner ? await listStaffInvites() : [];

  const stats = {
    openTickets: tickets.filter((t) => t.status !== "Resolved").length,
    pendingApplications: applications.filter(
      (a) => a.status === "Received" || a.status === "Under Review"
    ).length,
    totalThreads: threads.length,
    activeStaff: staffMembers.length,
  };

  return NextResponse.json({
    user: auth.user,
    stats,
    broadcast,
    tickets,
    threads,
    applications,
    staffMembers,
    invites,
  });
}
