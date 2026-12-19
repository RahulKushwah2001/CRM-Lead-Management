import { useEffect, useState } from "react";
import { api } from "../api.js";

/** Add and remove the employees that leads can be assigned to. */
export default function TeamModal({ employees, onClose, onChanged }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function add(e) {
    e.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Enter a name to add.");
      return;
    }
    try {
      await api.createEmployee(name.trim());
      setName("");
      onChanged("Employee added");
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    setConfirmId(null);
    setError("");
    try {
      await api.deleteEmployee(id);
      onChanged("Employee removed");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="team-modal-title"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title h5" id="team-modal-title">
                Team
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <div className="modal-body">
              <p className="text-secondary small">Employees you can assign leads to.</p>
              <ul className="list-group mb-3">
                {employees.length === 0 && <li className="list-group-item text-secondary">No employees yet.</li>}
                {employees.map((e) => (
                  <li key={e.id} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>
                      {e.name} <span className="text-secondary small">· {e.lead_count} {e.lead_count === 1 ? "lead" : "leads"}</span>
                    </span>
                    {confirmId === e.id ? (
                      <span className="text-nowrap">
                        <span className="text-danger small me-2">Their leads become unassigned.</span>
                        <button className="btn btn-sm btn-danger me-1" onClick={() => remove(e.id)}>
                          Remove
                        </button>
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => setConfirmId(null)}>
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => setConfirmId(e.id)}>
                        Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <form className="d-flex gap-2" onSubmit={add} noValidate>
                <label htmlFor="emp-name" className="visually-hidden">
                  Employee name
                </label>
                <input
                  id="emp-name"
                  className="form-control"
                  placeholder="Add an employee"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                  autoComplete="off"
                  autoFocus
                />
                <button type="submit" className="btn btn-dark">
                  Add
                </button>
              </form>
              {error && <div className="text-danger small mt-2">{error}</div>}
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
