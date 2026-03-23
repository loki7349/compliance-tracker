import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";

const STATUSES = ["", "Pending", "In Progress", "Completed", "Cancelled"];
const CATEGORIES = [
  "",
  "Tax Filing",
  "Tax Payment",
  "Audit",
  "Regulatory",
  "Secretarial",
  "Payroll",
  "Other",
];
const SORTS = [
  { value: "due_date", label: "Due Date" },
  { value: "priority", label: "Priority" },
  { value: "created_at", label: "Created" },
  { value: "title", label: "Title" },
];

export default function TaskFilters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        padding: "12px 20px",
        borderBottom: "1px solid var(--border)",
        flexWrap: "wrap",
        alignItems: "center",
      }}
    >
      {/* Search */}
      <div style={{ position: "relative", flex: "1 1 180px", minWidth: 140 }}>
        <Search
          size={13}
          style={{
            position: "absolute",
            left: 10,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text-dim)",
          }}
        />
        <input
          type="text"
          placeholder="Search tasks…"
          value={filters.search}
          onChange={set("search")}
          style={inputStyle({ paddingLeft: 30 })}
        />
      </div>

      <FilterSelect
        value={filters.status}
        onChange={set("status")}
        options={STATUSES}
        label="Status"
      />
      <FilterSelect
        value={filters.category}
        onChange={set("category")}
        options={CATEGORIES}
        label="Category"
      />

      {/* Sort */}
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        <SlidersHorizontal size={12} style={{ color: "var(--text-dim)" }} />
        <FilterSelect
          value={filters.sort}
          onChange={set("sort")}
          options={SORTS.map((s) => s.value)}
          labels={SORTS.map((s) => s.label)}
          label="Sort by"
        />
        <FilterSelect
          value={filters.dir}
          onChange={set("dir")}
          options={["asc", "desc"]}
          labels={["↑ Asc", "↓ Desc"]}
          label="Dir"
        />
      </div>
    </div>
  );
}

function FilterSelect({ value, onChange, options, labels, label }) {
  return (
    <select value={value} onChange={onChange} style={inputStyle({ minWidth: 100 })}>
      {options.map((o, i) => (
        <option key={o} value={o}>
          {o === "" ? `All ${label}s` : (labels ? labels[i] : o)}
        </option>
      ))}
    </select>
  );
}

function inputStyle(extra = {}) {
  return {
    background: "var(--surface-2)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    color: "var(--text)",
    fontSize: 12,
    padding: "6px 10px",
    outline: "none",
    fontFamily: "'DM Sans', sans-serif",
    transition: "border-color 0.15s",
    cursor: "pointer",
    ...extra,
  };
}
