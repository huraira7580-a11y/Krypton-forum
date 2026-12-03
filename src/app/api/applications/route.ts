import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createStaffApplication, listStaffApplications } from "@/lib/db";
import { notifyApplicationWebhook } from "@/lib/webhooks";
import { siteConfig } from "@/config/site";
import {
  isMeaningfulText,
  validateAge,
  validateDiscordUsername,
  validateMinecraftIgn,
  validateTimezone,
  validateUrlField,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const applications = await listStaffApplications();
  return NextResponse.json({
    count: applications.length,
    recent: applications.slice(0, 5).map((a) => ({
      id: a.id,
      roleTitle: a.roleTitle,
      department: a.department,
      status: a.status,
      createdAt: a.createdAt,
    })),
  });
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const body = (await request.json()) as {
      roleId?: string;
      ign?: string;
      discord?: string;
      age?: string | number;
      timezone?: string;
      availability?: string;
      noPriorExperience?: boolean;
      experience?: string;
      portfolioUrl?: string;
      whyKrypton?: string;
      scenarioAnswer?: string;
    };

    const roleSpec = siteConfig.staffRoles.find((r) => r.id === body.roleId);
    if (!roleSpec) {
      return NextResponse.json(
        { error: "Please select one of the 11 official staff roles." },
        { status: 400 }
      );
    }

    const ignCheck = validateMinecraftIgn(body.ign ?? "");
    if (!ignCheck.valid) {
      return NextResponse.json({ error: ignCheck.error }, { status: 400 });
    }

    const discordCheck = validateDiscordUsername(body.discord ?? "");
    if (!discordCheck.valid) {
      return NextResponse.json({ error: discordCheck.error }, { status: 400 });
    }

    const ageCheck = validateAge(body.age ?? "");
    if (!ageCheck.valid || ageCheck.value === undefined) {
      return NextResponse.json({ error: ageCheck.error }, { status: 400 });
    }

    const tzCheck = validateTimezone(body.timezone ?? "");
    if (!tzCheck.valid) {
      return NextResponse.json({ error: tzCheck.error }, { status: 400 });
    }

    if (!body.availability) {
      return NextResponse.json(
        { error: "Please select your weekly availability." },
        { status: 400 }
      );
    }

    let finalExperience = "First-time applicant (No prior staff experience)";
    if (!body.noPriorExperience) {
      const expCheck = isMeaningfulText(
        body.experience ?? "",
        25,
        5,
        "Previous experience"
      );
      if (!expCheck.valid) {
        return NextResponse.json({ error: expCheck.error }, { status: 400 });
      }
      finalExperience = body.experience!.trim();
    }

    const urlCheck = validateUrlField(body.portfolioUrl ?? "", {
      required: Boolean(roleSpec.needsPortfolio),
      httpsOnly: false,
      label: "Portfolio / Channel URL",
    });
    if (!urlCheck.valid) {
      return NextResponse.json({ error: urlCheck.error }, { status: 400 });
    }

    const whyCheck = isMeaningfulText(
      body.whyKrypton ?? "",
      80,
      15,
      "Why Krypton Network"
    );
    if (!whyCheck.valid) {
      return NextResponse.json({ error: whyCheck.error }, { status: 400 });
    }

    const scenarioCheck = isMeaningfulText(
      body.scenarioAnswer ?? "",
      100,
      18,
      "Scenario response"
    );
    if (!scenarioCheck.valid) {
      return NextResponse.json({ error: scenarioCheck.error }, { status: 400 });
    }

    const application = await createStaffApplication({
      userId: currentUser?.id,
      username: currentUser?.username,
      roleId: roleSpec.id,
      roleTitle: roleSpec.title,
      department: roleSpec.department,
      ign: body.ign!,
      discord: body.discord!.trim().toLowerCase(),
      age: ageCheck.value,
      timezone: body.timezone!,
      availability: body.availability,
      experience: finalExperience,
      portfolioUrl: body.portfolioUrl,
      whyKrypton: body.whyKrypton!,
      scenarioAnswer: body.scenarioAnswer!,
    });

    await notifyApplicationWebhook(application);
    return NextResponse.json({ application }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit staff application." },
      { status: 500 }
    );
  }
}
