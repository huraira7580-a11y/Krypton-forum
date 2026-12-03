import { RANK_STYLES } from "@/lib/format";
import type { RankId } from "@/types/krypton";

interface RankBadgeProps {
  rank: RankId;
  size?: "xs" | "sm" | "md";
}

export function RankBadge({ rank, size = "xs" }: RankBadgeProps) {
  const style = RANK_STYLES[rank] ?? RANK_STYLES.Player;
  return (
    <span
      className={`inline-flex items-center rounded font-mono-tech font-semibold uppercase tracking-wide ${
        size === "xs"
          ? "px-1.5 py-0.5 text-[10px]"
          : size === "sm"
          ? "px-2 py-0.5 text-[11px]"
          : "px-2.5 py-1 text-xs"
      }`}
      style={{
        color: style.color,
        backgroundColor: style.bg,
        border: `1px solid ${style.border}`,
      }}
    >
      {style.label}
    </span>
  );
}
