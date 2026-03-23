import React, { useState } from "react";
import { Calendar, Tag, Zap, ChevronDown } from "lucide-react";

const STATUSES = ["Pending", "In Progress", "Completed", "Cancelled"];

const STATUS_STYLE = {
  Pending:     { color: "var(--accent)",  bg: "var(--accent-dim)"  },
  "In Progress": { color: "var(--purple)", bg: "var(--purple-dim)" },
  Completed:   { color: "var(--green)",  bg: "var(--green-dim)"   },
  Cancelled:   { color: "var(--text-dim)", bg: "var(--surface-2)" },
};

const PRIORITY_STYLE = {
  Low:      { color: "var(--text-dim)" },
  Medium:   { color: "var(--text-muted)" },
  High:     { color: "var(--amber)" },
  Critical: { color: "var(--red)" },
};

export default function TaskCard({ task, onStatusChange, style }) {
  const [updating, setUpdating] = useState(false);
  const isOverdue = task.is_overdue === 1;
  const ss = STATUS_STYLE[task.status] || STATUS_STYLE.Pending;
  const ps = PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.Medium;

  const handleStatusChange = async (newStatus) => {
    if (newStatus === task.status) return;
    setUpdating(true);
    await onStatusChange(task.id, newStatus);
    setUpdating(false);
  };

  return (
    <div
      className="animate-fade-in"
      style={{
        background: "var(--surface)",
        border: isOverdue
          ? "1px solid var(--amber)"
          : "1px solid var(--border)",
        borderRadius: 10,
        padding: "14px 16px",
        position: "relative",
        overflow: "hidden",
        transition: "border-color 0.2s",
        ...style,
      }}
    >
      {/* Overdue stripe */}
      {isOverdue && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 3,
            height: "100%",
            background: "var(--amber)",
          }}
        />
      )}

      <div style={{ paddingLeft: isOverdue ? 8 : 0 }}>
        {/* Top row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 10,
            marginBottom: 6,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
              {isOverdue && (
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 9,
                    color: "var(--amber)",
                    background: "var(--amber-dim)",
                    padding: "2px 6px",
                    borderRadius: 4,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                  }}
                >
                  Overdue
                </span>
              )}
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 9,
                  color: ps.color,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                <Zap size={9} style={{ display: "inline", marginRight: 2 }} />
                {task.priority}
              </span>
            </div>
            <h3
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 600,
                color: "var(--text)",
                lineHeight: 1.3,
                fontFamily: "'Syne', sans-serif",
              }}
            >
              {task.title}
            </h3>
            {task.description && (
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: 12,
                  color: "var(--text-muted)",
                  lineHeight: 1.4,
                }}
              >
                {task.description}
              </p>
            )}
          </div>

          {/* Status dropdown */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <select
              value={task.status}
              disabled={updating}
              onChange={(e) => handleStatusChange(e.target.value)}
              style={{
                appearance: "none",
                background: ss.bg,
                border: `1px solid ${ss.color}40`,
                borderRadius: 6,
                color: ss.color,
                fontSize: 11,
                padding: "4px 22px 4px 8px",
                cursor: "pointer",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 500,
                outline: "none",
                opacity: updating ? 0.5 : 1,
                letterSpacing: "0.03em",
              }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown
              size={10}
              style={{
                position: "absolute",
                right: 6,
                top: "50%",
                transform: "translateY(-50%)",
                color: ss.color,
                pointerEvents: "none",
              }}
            />
          </div>
        </div>

        {/* Meta row */}
        <div
          style={{
            display: "flex",
            gap: 12,
            alignItems: "center",
            marginTop: 8,
            flexWrap: "wrap",
          }}
        >
          <MetaChip
            icon={<Calendar size={10} />}
            text={formatDate(task.due_date)}
            color={isOverdue ? "var(--amber)" : "var(--text-dim)"}
          />
          <MetaChip
            icon={<Tag size={10} />}
            text={task.category}
            color="var(--text-dim)"
          />
        </div>
      </div>
    </div>
  );
}

function MetaChip({ icon, text, color }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: 11,
        color,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {icon}
      {text}
    </span>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
