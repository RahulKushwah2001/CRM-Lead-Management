import { useEffect, useState } from "react";
import { api } from "../api.js";
import { SOURCES, STATUSES } from "../constants.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f) {
  const errors = {};
  if (!f.name.trim()) errors.name = "Enter the lead's name.";
  const digits = f.phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15 || /[^\d\s+\-()]/.test(f.phone)) {
    errors.phone = "Enter a phone number with 7 to 15 digits.";
  }
  if (!EMAIL_RE.test(f.email.trim())) errors.email = "Enter a valid email, like name@company.com.";
  if (!f.source) errors.source = "Choose where this lead came from.";
  return errors;
}

/** Add a new lead (lead = null) or edit an existing one. */
export default function LeadFormModal({ lead, employees, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: lead?.name ?? "",
    phone: lead?.phone ?? "",
    email: lead?.email ?? "",
    source: lead?.source ?? "",
    status: lead?.status ?? "New",
    assigned_to: lead?.assigned_to ?? "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setServerError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const body = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      source: form.source,
      status: form.status,
      assigned_to: form.assigned_to || null,
    };
    setSaving(true);
    try {
      if (lead) await api.updateLead(lead.id, body);
      else await api.createLead(body);
      onSaved(lead ? "Lead updated" : "Lead added");
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  const field = (id, label, input, error) => (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold small">
        {label}
      </label>
      {input}
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
  const cls = (key) => `form-control ${errors[key] ? "is-invalid" : ""}`;

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-modal-title"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="modal-dialog modal-dialog-centered">
          <form className="modal-content" onSubmit={submit} noValidate>
            <div className="modal-header">
              <h2 className="modal-title h5" id="lead-modal-title">
                {lead ? "Edit lead" : "Add lead"}
              </h2>
              <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
            </div>
            <div className="modal-body">
              {serverError && <div className="alert alert-danger py-2">{serverError}</div>}
              {field("l-name", "Name", <input id="l-name" className={cls("name")} value={form.name} onChange={set("name")} maxLength={80} autoFocus autoComplete="off" />, errors.name)}
              {field("l-phone", "Phone number", <input id="l-phone" type="tel" className={cls("phone")} value={form.phone} onChange={set("phone")} placeholder="+91 98100 00000" maxLength={24} autoComplete="off" />, errors.phone)}
              {field("l-email", "Email", <input id="l-email" type="email" className={cls("email")} value={form.email} onChange={set("email")} maxLength={120} autoComplete="off" />, errors.email)}
              {field(
                "l-source",
                "Source",
                <select id="l-source" className={`form-select ${errors.source ? "is-invalid" : ""}`} value={form.source} onChange={set("source")}>
                  <option value="">Choose a source</option>
                  {SOURCES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>,
                errors.source
              )}
              <div className="row">
                <div className="col-sm-6">
                  {field(
                    "l-status",
                    "Status",
                    <select id="l-status" className="form-select" value={form.status} onChange={set("status")}>
                      {STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="col-sm-6">
                  {field(
                    "l-assigned",
                    "Assigned to",
                    <select id="l-assigned" className="form-select" value={form.assigned_to} onChange={set("assigned_to")}>
                      <option value="">Unassigned</option>
                      {employees.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-dark" disabled={saving}>
                {saving ? "Saving…" : lead ? "Save changes" : "Save lead"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
}
