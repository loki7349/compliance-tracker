import React from "react";

const STAT_CONFIG = [
  { key: "total",       label: "Total",       color: "var(--text-muted)" },
  { key: "pending",     label: "Pending",     color: "var(--accent)" },
  { key: "in_progress", label: "In Progress", color: "var(--purple)" },
  { key: "completed",   label: "Completed",   color: "var(--green)" },
  { key: "overdue",     label: "Overdue",     color: "var(--amber)" },
];

export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <div
      style={{
        display: "flex",
        gap: 0,
        borderBottom: "1px solid var(--border)",
      }}
    >
      {STAT_CONFIG.map(({ key, label, color }, i) => (
        <div
          key={key}
          style={{
            flex: 1,
            padding: "14px 0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRight: i < STAT_CONFIG.length - 1 ? "1px solid var(--border)" : "none",
            gap: 2,
          }}
        >
          <span
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: 22,
              fontWeight: 700,
              color,
              lineHeight: 1,
            }}
          >
            {stats[key] ?? 0}
          </span>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 9,
              color: "var(--text-dim)",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
