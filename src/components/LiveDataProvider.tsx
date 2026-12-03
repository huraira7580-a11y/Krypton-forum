"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { LiveDiscordData, LiveServerStatusData } from "@/types/krypton";

export interface LatencyPoint {
  time: string;
  ms: number;
  online: boolean;
}

interface LiveDataContextValue {
  server: LiveServerStatusData | null;
  discord: LiveDiscordData | null;
  serverLoading: boolean;
  discordLoading: boolean;
  refreshing: boolean;
  secondsRemaining: number;
  latencyHistory: LatencyPoint[];
  refreshServer: () => Promise<void>;
}

const LiveDataContext = createContext<LiveDataContextValue | null>(null);
const POLL_SECONDS = 30;

export function LiveDataProvider({ children }: { children: React.ReactNode }) {
  const [server, setServer] = useState<LiveServerStatusData | null>(null);
  const [discord, setDiscord] = useState<LiveDiscordData | null>(null);
  const [serverLoading, setServerLoading] = useState(true);
  const [discordLoading, setDiscordLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(POLL_SECONDS);
  const [latencyHistory, setLatencyHistory] = useState<LatencyPoint[]>([]);

  const loadServer = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await fetch("/api/server-status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as LiveServerStatusData;
        setServer(data);
        if (typeof data.latencyMs === "number") {
          const point: LatencyPoint = {
            time: new Date(data.checkedAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
            ms: data.latencyMs,
            online: data.online,
          };
          setLatencyHistory((prev) => [...prev.slice(-11), point]);
        }
      }
    } catch {
      // Keep prior telemetry on transient hiccup
    } finally {
      setServerLoading(false);
      setRefreshing(false);
      setSecondsRemaining(POLL_SECONDS);
    }
  }, []);

  const loadDiscord = useCallback(async () => {
    try {
      const res = await fetch("/api/discord");
      if (res.ok) {
        const data = (await res.json()) as LiveDiscordData;
        setDiscord(data);
      }
    } catch {
      // Ignore transient error
    } finally {
      setDiscordLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServer(false);
    loadDiscord();

    const serverInterval = setInterval(() => loadServer(false), POLL_SECONDS * 1000);
    const discordInterval = setInterval(() => loadDiscord(), 90 * 1000);
    const countdown = setInterval(() => {
      setSecondsRemaining((s) => (s > 1 ? s - 1 : POLL_SECONDS));
    }, 1000);

    return () => {
      clearInterval(serverInterval);
      clearInterval(discordInterval);
      clearInterval(countdown);
    };
  }, [loadServer, loadDiscord]);

  return (
    <LiveDataContext.Provider
      value={{
        server,
        discord,
        serverLoading,
        discordLoading,
        refreshing,
        secondsRemaining,
        latencyHistory,
        refreshServer: () => loadServer(true),
      }}
    >
      {children}
    </LiveDataContext.Provider>
  );
}

export function useLiveData() {
  const ctx = useContext(LiveDataContext);
  if (!ctx) {
    throw new Error("useLiveData must be used within LiveDataProvider");
  }
  return ctx;
}
