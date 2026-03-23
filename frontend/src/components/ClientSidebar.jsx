import React from "react";
import { Building2, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function ClientSidebar({ clients, selectedId, onSelect, loading }) {
  return (
    <aside
      style={{
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        width: 280,
        minWidth: 280,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px 20px 16px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <div
            style={{
              width: 28,
              height: 28,
              background: "var(--accent)",
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: 14, fontWeight: 700, color: "#fff", fontFamily: "var(--font-display)" }}>L</span>
          </div>
          <span
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700,
              fontSize: 15,
              color: "var(--text)",
              letterSpacing: "-0.3px",
            }}
          >
            LedgersCFO
          </span>
        </div>
        <p
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 10,
            color: "var(--text-dim)",
            margin: 0,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Compliance Tracker
        </p>
      </div>

      {/* Clients label */}
      <div style={{ padding: "14px 20px 8px" }}>
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 9,
            color: "var(--text-dim)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            fontWeight: 500,
          }}
        >
          Clients — {clients.length}
        </span>
      </div>

      {/* Client list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 10px 16px" }}>
        {loading ? (
          <div style={{ padding: "20px", color: "var(--text-dim)", fontSize: 13 }}>
            Loading clients…
          </div>
        ) : (
          clients.map((c, i) => {
            const isSelected = c.id === selectedId;
            const hasOverdue = c.overdue_tasks > 0;
            return (
              <button
                key={c.id}
                onClick={() => onSelect(c.id)}
                className="animate-slide-in"
                style={{
                  animationDelay: `${i * 40}ms`,
                  width: "100%",
                  background: isSelected ? "var(--surface-2)" : "transparent",
                  border: isSelected
                    ? "1px solid var(--border-light)"
                    : "1px solid transparent",
                  borderRadius: 8,
                  padding: "10px 12px",
                  cursor: "pointer",
                  textAlign: "left",
                  marginBottom: 2,
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.background = "var(--surface-2)";
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.background = "transparent";
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div
                    style={{
                      marginTop: 1,
                      color: isSelected ? "var(--accent)" : "var(--text-dim)",
                      transition: "color 0.15s",
                      flexShrink: 0,
                    }}
                  >
                    <Building2 size={14} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 13,
                        fontWeight: isSelected ? 600 : 400,
                        color: isSelected ? "var(--text)" : "var(--text-muted)",
                        lineHeight: 1.3,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {c.company_name}
                    </p>
                    <p
                      style={{
                        margin: "2px 0 0",
                        fontSize: 11,
                        color: "var(--text-dim)",
                        fontFamily: "'JetBrains Mono', monospace",
                      }}
                    >
                      {c.country} · {c.entity_type}
                    </p>
                    {/* Task badges */}
                    <div
                      style={{
                        display: "flex",
                        gap: 6,
                        marginTop: 6,
                        flexWrap: "wrap",
                      }}
                    >
                      {c.total_tasks > 0 && (
                        <Badge
                          icon={<CheckCircle2 size={9} />}
                          text={`${c.completed_tasks}/${c.total_tasks}`}
                          color="var(--text-dim)"
                        />
                      )}
                      {hasOverdue && (
                        <Badge
                          icon={<AlertTriangle size={9} />}
                          text={`${c.overdue_tasks} overdue`}
                          color="var(--amber)"
                          bg="var(--amber-dim)"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}

function Badge({ icon, text, color, bg }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 3,
        fontSize: 10,
        color,
        background: bg || "transparent",
        padding: bg ? "1px 5px" : 0,
        borderRadius: 4,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {icon}
      {text}
    </span>
  );
}
