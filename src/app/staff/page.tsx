import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, isOwnerRole, isStaffRole } from "@/lib/auth";
import {
  getSiteBroadcast,
  listForumThreads,
  listStaffApplications,
  listStaffInvites,
  listStaffMembers,
  listSupportTickets,
} from "@/lib/db";
import { StaffPanelClient } from "@/components/staff/StaffPanelClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Staff Command Center",
  robots: { index: false, follow: false },
};

export default async function StaffPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/");
  }

  const [tickets, threads, applications, broadcast, staffMembers] =
    await Promise.all([
      listSupportTickets(),
      listForumThreads(),
      listStaffApplications(),
      getSiteBroadcast(),
      listStaffMembers(),
    ]);

  const invites = isOwnerRole(user.role) ? await listStaffInvites() : [];

  return (
    <StaffPanelClient
      currentUser={user}
      initialBroadcast={broadcast}
      initialTickets={tickets}
      initialThreads={threads}
      initialApplications={applications}
      initialStaffMembers={staffMembers}
      initialInvites={invites}
    />
  );
}
