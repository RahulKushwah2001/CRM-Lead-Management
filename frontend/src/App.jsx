import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import Dashboard from "./components/Dashboard.jsx";
import Filters from "./components/Filters.jsx";
import LeadTable from "./components/LeadTable.jsx";
import LeadFormModal from "./components/LeadFormModal.jsx";
import TeamModal from "./components/TeamModal.jsx";

const EMPTY_FILTERS = { search: "", status: "", source: "", assigned_to: "", sort: "newest" };

function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const search = useDebounced(filters.search);

  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null); // lead being edited, or null when adding
  const [teamOpen, setTeamOpen] = useState(false);

  // Leads: reload whenever a filter changes or something was saved
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .listLeads({ ...filters, search })
      .then((data) => {
        if (!cancelled) {
          setLeads(data);
          setError("");
        }
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filters.status, filters.source, filters.assigned_to, filters.sort, reloadKey]);

  // Employees and dashboard numbers: reload after every change
  const loadSide = useCallback(() => {
    api.listEmployees().then(setEmployees).catch((e) => setError(e.message));
    api.getDashboard().then(setDashboard).catch((e) => setError(e.message));
  }, []);
  useEffect(loadSide, [loadSide, reloadKey]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(t);
  }, [notice]);

  const refresh = (message) => {
    if (message) setNotice(message);
    setReloadKey((k) => k + 1);
  };

  const attempt = async (fn, message) => {
    try {
      await fn();
      refresh(message);
    } catch (e) {
      setError(e.message);
    }
  };

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (lead) => {
    setEditing(lead);
    setFormOpen(true);
  };

  const filtered = Boolean(filters.search || filters.status || filters.source || filters.assigned_to);

  return (
    <>
      <nav className="navbar navbar-dark bg-dark mb-4">
        <div className="container">
          <span className="navbar-brand mb-0 h1 fw-bold">Leadbook CRM</span>
          <div className="d-flex gap-2">
            <button className="btn btn-outline-light" onClick={() => setTeamOpen(true)}>
              Team
            </button>
            <button className="btn btn-light fw-semibold" onClick={openAdd}>
              Add lead
            </button>
          </div>
        </div>
      </nav>

      <main className="container pb-5">
        {error && (
          <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
            <span>{error}</span>
            <button className="btn btn-sm btn-outline-danger" onClick={() => { setError(""); refresh(); }}>
              Retry
            </button>
          </div>
        )}
        {notice && (
          <div className="alert alert-success py-2" role="status">
            {notice}
          </div>
        )}

        <Dashboard data={dashboard} />

        <Filters
          filters={filters}
          setFilters={setFilters}
          employees={employees}
          statusCounts={dashboard?.by_status}
          onClear={() => setFilters(EMPTY_FILTERS)}
        />

        <div className="text-secondary small mb-2" aria-live="polite">
          {loading ? "Loading leads…" : `${leads.length} ${leads.length === 1 ? "lead" : "leads"}${filtered ? " match" : ""}`}
        </div>

        <LeadTable
          leads={leads}
          employees={employees}
          loading={loading}
          filtered={filtered}
          onAdd={openAdd}
          onClear={() => setFilters(EMPTY_FILTERS)}
          onEdit={openEdit}
          onStatus={(lead, status) => attempt(() => api.updateLead(lead.id, { status }), `Status set to ${status}`)}
          onAssign={(lead, employeeId) => attempt(() => api.updateLead(lead.id, { assigned_to: employeeId }), "Assignment updated")}
          onDelete={(lead) => attempt(() => api.deleteLead(lead.id), "Lead deleted")}
        />
      </main>

      {formOpen && (
        <LeadFormModal
          lead={editing}
          employees={employees}
          onClose={() => setFormOpen(false)}
          onSaved={(message) => {
            setFormOpen(false);
            refresh(message);
          }}
        />
      )}
      {teamOpen && (
        <TeamModal employees={employees} onClose={() => setTeamOpen(false)} onChanged={(message) => refresh(message)} />
      )}
    </>
  );
}
