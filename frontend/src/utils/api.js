const BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) {
    const msg =
      json.errors?.[0]?.msg || json.error || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json;
}

export const api = {
  getClients: () => request("/clients"),
  getClient: (id) => request(`/clients/${id}`),
  createClient: (body) =>
    request("/clients", { method: "POST", body: JSON.stringify(body) }),

  getTasks: (clientId, params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v))
    ).toString();
    return request(`/clients/${clientId}/tasks${qs ? `?${qs}` : ""}`);
  },
  createTask: (clientId, body) =>
    request(`/clients/${clientId}/tasks`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateTaskStatus: (clientId, taskId, status) =>
    request(`/clients/${clientId}/tasks/${taskId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
