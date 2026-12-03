import type { Metadata } from "next";
import { ApplyClient } from "@/components/apply/ApplyClient";

export const metadata: Metadata = {
  title: "Staff Recruitment",
  description:
    "Apply to join Krypton Network across 11 official roles in Moderation & Support, Community & Events, Development, and Creative & Media.",
};

export default function ApplyPage() {
  return <ApplyClient />;
}
