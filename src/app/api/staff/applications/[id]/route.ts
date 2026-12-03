import { NextRequest, NextResponse } from "next/server";
import { requireStaffUser } from "@/lib/auth";
import { staffUpdateApplicationStatus } from "@/lib/db";
import type { StaffApplication } from "@/types/krypton";

export const dynamic = "force-dynamic";

const VALID_STATUSES: StaffApplication["status"][] = [
  "Received",
  "Under Review",
  "Accepted",
  "Rejected",
];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireStaffUser();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: StaffApplication["status"];
    };
    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Invalid application status." },
        { status: 400 }
      );
    }

    const updated = await staffUpdateApplicationStatus(
      decodeURIComponent(id),
      body.status
    );
    if (!updated) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ application: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update application status." },
      { status: 500 }
    );
  }
}
