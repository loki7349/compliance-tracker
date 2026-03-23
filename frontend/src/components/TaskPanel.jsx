import React, { useEffect, useState, useCallback } from "react";
import { Plus, RefreshCw, Inbox } from "lucide-react";
import { api } from "../utils/api";
import StatsBar from "./StatsBar";
import TaskFilters from "./TaskFilters";
import TaskCard from "./TaskCard";
import AddTaskModal from "./AddTaskModal";

const DEFAULT_FILTERS = {
  status: "",
  category: "",
  search: "",
  sort: "due_date",
  dir: "asc",
};

export default function TaskPanel({ client }) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showAdd, setShowAdd] = useState(false);

  const fetchTasks = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.getTasks(client.id, {
        status: filters.status,
        category: filters.category,
        search: filters.search,
        sort: filters.sort,
        dir: filters.dir,
      });
      setTasks(res.data);
      setStats(res.stats);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [client, filters]);

  useEffect(() => {
    setFilters(DEFAULT_FILTERS);
  }, [client?.id]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await api.updateTaskStatus(client.id, taskId, newStatus);
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...res.data, is_overdue: t.is_overdue } : t))
      );
      // Refresh stats
      fetchTasks();
    } catch (e) {
      alert("Failed to update status: " + e.message);
    }
  };

  const handleAddTask = async (formData) => {
    await api.createTask(client.id, formData);
    fetchTasks();
  };

  if (!client) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <Inbox size={40} style={{ color: "var(--text-dim)" }} strokeWidth={1} />
        <p
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 16,
            color: "var(--text-dim)",
            margin: 0,
            fontWeight: 600,
          }}
        >
          Select a client to view tasks
        </p>
        <p style={{ fontSize: 12, color: "var(--text-dim)", margin: 0 }}>
          Choose from the sidebar on the left
        </p>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Client header */}
      <div
        style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontFamily: "'Syne', sans-serif",
              fontSize: 20,
              fontWeight: 700,
              color: "var(--text)",
              letterSpacing: "-0.4px",
            }}
          >
            {client.company_name}
          </h1>
          <p
            style={{
              margin: "2px 0 0",
              fontSize: 11,
              color: "var(--text-dim)",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {client.entity_type} · {client.country}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={fetchTasks}
            title="Refresh"
            style={btnStyle("ghost")}
          >
            <RefreshCw size={13} style={{ color: "var(--text-muted)" }} />
          </button>
          <button
            onClick={() => setShowAdd(true)}
            style={btnStyle("primary")}
          >
            <Plus size={14} />
            Add Task
          </button>
        </div>
      </div>

      {/* Stats */}
      <StatsBar stats={stats} />

      {/* Filters */}
      <TaskFilters filters={filters} onChange={setFilters} />

      {/* Task list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 20px" }}>
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchTasks} />
        ) : tasks.length === 0 ? (
          <EmptyState hasFilters={Object.values(filters).some(Boolean)} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {tasks.map((task, i) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                style={{ animationDelay: `${i * 30}ms` }}
              />
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddTaskModal
          clientName={client.company_name}
          onClose={() => setShowAdd(false)}
          onSubmit={handleAddTask}
        />
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            height: 96,
            opacity: 1 - i * 0.15,
            animation: "pulse 1.4s ease-in-out infinite",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50%       { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "40px 20px",
        color: "var(--red)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
      }}
    >
      <p style={{ margin: 0, fontSize: 13 }}>Error: {message}</p>
      <button
        onClick={onRetry}
        style={{
          ...btnStyle("ghost"),
          fontSize: 12,
          color: "var(--accent)",
        }}
      >
        Try again
      </button>
    </div>
  );
}

function EmptyState({ hasFilters }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "50px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
      }}
    >
      <Inbox size={36} style={{ color: "var(--text-dim)" }} strokeWidth={1} />
      <p
        style={{
          fontFamily: "'Syne', sans-serif",
          fontSize: 14,
          color: "var(--text-muted)",
          margin: 0,
          fontWeight: 600,
        }}
      >
        {hasFilters ? "No tasks match your filters" : "No tasks yet"}
      </p>
      <p style={{ fontSize: 12, color: "var(--text-dim)", margin: 0 }}>
        {hasFilters
          ? "Try adjusting or clearing your filters"
          : "Click "Add Task" to create the first one"}
      </p>
    </div>
  );
}

function btnStyle(variant) {
  const base = {
    border: "1px solid var(--border)",
    borderRadius: 8,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 13,
    fontWeight: 500,
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.15s",
    padding: "7px 14px",
  };
  if (variant === "primary") {
    return { ...base, background: "var(--accent)", border: "none", color: "#fff", padding: "7px 16px" };
  }
  return { ...base, background: "var(--surface-2)", color: "var(--text-muted)", padding: "7px 10px" };
}
