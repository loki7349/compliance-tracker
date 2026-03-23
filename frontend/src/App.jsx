import React, { useEffect, useState } from "react";
import { api } from "./utils/api";
import ClientSidebar from "./components/ClientSidebar";
import TaskPanel from "./components/TaskPanel";

export default function App() {
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [loadingClients, setLoadingClients] = useState(true);
  const [clientError, setClientError] = useState("");

  const fetchClients = async () => {
    setLoadingClients(true);
    setClientError("");
    try {
      const res = await api.getClients();
      setClients(res.data);
      if (res.data.length > 0 && !selectedClientId) {
        setSelectedClientId(res.data[0].id);
      }
    } catch (e) {
      setClientError(e.message);
    } finally {
      setLoadingClients(false);
    }
  };

  useEffect(() => {
    fetchClients();
    // Poll every 30s to keep client badges fresh
    const interval = setInterval(fetchClients, 30000);
    return () => clearInterval(interval);
  }, []);

  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        overflow: "hidden",
        background: "var(--bg)",
      }}
    >
      <ClientSidebar
        clients={clients}
        selectedId={selectedClientId}
        onSelect={(id) => {
          setSelectedClientId(id);
          // Re-fetch clients after task changes to update badges
          setTimeout(fetchClients, 500);
        }}
        loading={loadingClients}
        error={clientError}
      />

      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "var(--bg)",
        }}
      >
        <TaskPanel
          client={selectedClient}
          onTasksChanged={fetchClients}
        />
      </main>
    </div>
  );
}
