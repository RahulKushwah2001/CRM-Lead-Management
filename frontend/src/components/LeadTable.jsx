import { useState } from "react";
import { STATUSES, statusClass } from "../constants.js";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function LeadTable({ leads, employees, loading, filtered, onStatus, onAssign, onEdit, onDelete, onAdd, onClear }) {
  const [confirmId, setConfirmId] = useState(null);

  if (!loading && leads.length === 0) {
    return (
      <div className="card border-0 shadow-sm">
        <div className="card-body text-center py-5">
          <h2 className="h5">{filtered ? "No leads match" : "No leads yet"}</h2>
          <p className="text-secondary">
            {filtered ? "Try a different search or clear the filters." : "Add your first lead to start tracking your pipeline."}
          </p>
          {filtered ? (
            <button className="btn btn-outline-dark" onClick={onClear}>
              Clear filters
            </button>
          ) : (
            <button className="btn btn-dark" onClick={onAdd}>
              Add lead
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="card border-0 shadow-sm">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Lead</th>
              <th>Source</th>
              <th>Status</th>
              <th>Assigned to</th>
              <th>Added</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody style={{ opacity: loading ? 0.6 : 1 }}>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>
                  <div className="lead-name">{lead.name}</div>
                  <div className="lead-sub">{lead.phone}</div>
                  <div className="lead-sub">{lead.email}</div>
                </td>
                <td>{lead.source}</td>
                <td>
                  <select
                    className={`form-select form-select-sm status-select ${statusClass(lead.status)}`}
                    value={lead.status}
                    onChange={(e) => onStatus(lead, e.target.value)}
                    aria-label={`Status for ${lead.name}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    className="form-select form-select-sm assign-select"
                    value={lead.assigned_to || ""}
                    onChange={(e) => onAssign(lead, e.target.value || null)}
                    aria-label={`Assigned to for ${lead.name}`}
                  >
                    <option value="">Unassigned</option>
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="text-secondary small text-nowrap">{formatDate(lead.created_at)}</td>
                <td className="text-end text-nowrap">
                  {confirmId === lead.id ? (
                    <>
                      <span className="text-danger small me-2">Delete?</span>
                      <button
                        className="btn btn-sm btn-danger me-1"
                        onClick={() => {
                          setConfirmId(null);
                          onDelete(lead);
                        }}
                      >
                        Yes
                      </button>
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmId(null)}>
                        No
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-sm btn-outline-dark me-1" onClick={() => onEdit(lead)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmId(lead.id)}>
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
