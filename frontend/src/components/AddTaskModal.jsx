import React, { useState } from "react";
import { X, Plus, Loader } from "lucide-react";

const CATEGORIES = [
  "Tax Filing",
  "Tax Payment",
  "Audit",
  "Regulatory",
  "Secretarial",
  "Payroll",
  "Other",
];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const STATUSES = ["Pending", "In Progress", "Completed", "Cancelled"];

const today = () => new Date().toISOString().split("T")[0];

export default function AddTaskModal({ clientName, onClose, onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Tax Filing",
    due_date: "",
    priority: "Medium",
    status: "Pending",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.due_date) e.due_date = "Due date is required";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSubmitting(true);
    setApiError("");
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: 16,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="animate-fade-in"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border-light)",
          borderRadius: 14,
          width: "100%",
          maxWidth: 520,
          overflow: "hidden",
          boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
        }}
      >
        {/* Modal header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 20px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: "'Syne', sans-serif",
                fontSize: 17,
                fontWeight: 700,
                color: "var(--text)",
              }}
            >
              New Task
            </h2>
            <p
              style={{
                margin: "2px 0 0",
                fontSize: 11,
                color: "var(--text-dim)",
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {clientName}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              padding: 6,
              cursor: "pointer",
              color: "var(--text-muted)",
              display: "flex",
              alignItems: "center",
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Form */}
        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Title */}
          <Field label="Task Title *" error={errors.title}>
            <input
              autoFocus
              type="text"
              placeholder="e.g. Annual GST Return Filing"
              value={form.title}
              onChange={set("title")}
              style={inputSt(!!errors.title)}
            />
          </Field>

          {/* Description */}
          <Field label="Description">
            <textarea
              placeholder="Optional details…"
              value={form.description}
              onChange={set("description")}
              rows={2}
              style={{ ...inputSt(false), resize: "vertical", minHeight: 60 }}
            />
          </Field>

          {/* Row: Category + Priority */}
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="Category" style={{ flex: 1 }}>
              <select value={form.category} onChange={set("category")} style={inputSt(false)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Priority" style={{ flex: 1 }}>
              <select value={form.priority} onChange={set("priority")} style={inputSt(false)}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
          </div>

          {/* Row: Due Date + Status */}
          <div style={{ display: "flex", gap: 10 }}>
            <Field label="Due Date *" error={errors.due_date} style={{ flex: 1 }}>
              <input
                type="date"
                value={form.due_date}
                onChange={set("due_date")}
                min={today()}
                style={inputSt(!!errors.due_date)}
              />
            </Field>
            <Field label="Initial Status" style={{ flex: 1 }}>
              <select value={form.status} onChange={set("status")} style={inputSt(false)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>

          {apiError && (
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: "var(--red)",
                background: "var(--red-dim)",
                padding: "8px 12px",
                borderRadius: 6,
              }}
            >
              {apiError}
            </p>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "14px 20px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "8px 16px",
              color: "var(--text-muted)",
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              background: "var(--accent)",
              border: "none",
              borderRadius: 8,
              padding: "8px 18px",
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
              cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.7 : 1,
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            {submitting ? <Loader size={13} className="spin" /> : <Plus size={13} />}
            {submitting ? "Adding…" : "Add Task"}
          </button>
        </div>
      </div>

      <style>{`
        .spin { animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); cursor: pointer; }
      `}</style>
    </div>
  );
}

function Field({ label, error, children, style }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5, ...style }}>
      <label
        style={{
          fontSize: 11,
          fontWeight: 500,
          color: error ? "var(--red)" : "var(--text-muted)",
          fontFamily: "'JetBrains Mono', monospace",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </label>
      {children}
      {error && (
        <span style={{ fontSize: 11, color: "var(--red)" }}>{error}</span>
      )}
    </div>
  );
}

function inputSt(hasError) {
  return {
    background: "var(--surface-2)",
    border: `1px solid ${hasError ? "var(--red)" : "var(--border)"}`,
    borderRadius: 7,
    color: "var(--text)",
    fontSize: 13,
    padding: "8px 11px",
    outline: "none",
    fontFamily: "'DM Sans', sans-serif",
    width: "100%",
    transition: "border-color 0.15s",
  };
}
