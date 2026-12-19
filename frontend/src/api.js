// Thin wrapper around fetch for the FastAPI backend.
const BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (typeof body.detail === "string") message = body.detail;
      else if (Array.isArray(body.detail)) {
        message = body.detail.map((d) => d.msg.replace(/^Value error, /, "")).join(". ");
      }
    } catch {
      /* keep the default message */
    }
    throw new Error(message);
  }
  return res.status === 204 ? null : res.json();
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });

export const api = {
  listLeads(filters) {
    const qs = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) qs.set(key, value);
    });
    return request(`/api/leads?${qs}`);
  },
  createLead: (data) => request("/api/leads", json("POST", data)),
  updateLead: (id, data) => request(`/api/leads/${id}`, json("PATCH", data)),
  deleteLead: (id) => request(`/api/leads/${id}`, { method: "DELETE" }),

  listEmployees: () => request("/api/employees"),
  createEmployee: (name) => request("/api/employees", json("POST", { name })),
  deleteEmployee: (id) => request(`/api/employees/${id}`, { method: "DELETE" }),

  getDashboard: () => request("/api/dashboard"),
};
