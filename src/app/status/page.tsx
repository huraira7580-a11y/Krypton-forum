import type { Metadata } from "next";
import { StatusClient } from "@/components/status/StatusClient";

export const metadata: Metadata = {
  title: "Live Server Status",
  description:
    "Honest real-time telemetry for play.kryptonmc.fun, Minecraft MOTD monitor, Discord live pulse, and upcoming realm development tracker.",
};

export default function StatusPage() {
  return <StatusClient />;
}
