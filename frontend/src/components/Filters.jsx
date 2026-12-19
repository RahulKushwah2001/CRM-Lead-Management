import { SOURCES, STATUSES } from "../constants.js";

export default function Filters({ filters, setFilters, employees, statusCounts, onClear }) {
  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });
  const active = filters.search || filters.status || filters.source || filters.assigned_to;
  const allCount = statusCounts ? Object.values(statusCounts).reduce((a, b) => a + b, 0) : null;

  return (
    <section aria-label="Search and filter leads" className="mb-3">
      <div className="mb-3">
        <label htmlFor="search" className="visually-hidden">
          Search leads
        </label>
        <input
          id="search"
          type="search"
          className="form-control"
          placeholder="Search by name, phone or email"
          value={filters.search}
          onChange={set("search")}
          autoComplete="off"
        />
      </div>

      <div className="btn-group flex-wrap mb-3" role="group" aria-label="Filter by status">
        <button
          type="button"
          className={`btn btn-sm ${filters.status === "" ? "btn-dark" : "btn-outline-dark"}`}
          onClick={() => setFilters({ ...filters, status: "" })}
        >
          All {allCount !== null && <span className="opacity-75">{allCount}</span>}
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            className={`btn btn-sm ${filters.status === s ? "btn-dark" : "btn-outline-dark"}`}
            onClick={() => setFilters({ ...filters, status: s })}
          >
            {s} {statusCounts && <span className="opacity-75">{statusCounts[s]}</span>}
          </button>
        ))}
      </div>

      <div className="row g-2 align-items-end">
        <div className="col-sm-6 col-lg-3">
          <label htmlFor="f-source" className="form-label small text-secondary mb-1">
            Source
          </label>
          <select id="f-source" className="form-select" value={filters.source} onChange={set("source")}>
            <option value="">All sources</option>
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="col-sm-6 col-lg-3">
          <label htmlFor="f-assigned" className="form-label small text-secondary mb-1">
            Assigned to
          </label>
          <select id="f-assigned" className="form-select" value={filters.assigned_to} onChange={set("assigned_to")}>
            <option value="">Everyone</option>
            <option value="unassigned">Unassigned</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-sm-6 col-lg-3">
          <label htmlFor="f-sort" className="form-label small text-secondary mb-1">
            Sort by
          </label>
          <select id="f-sort" className="form-select" value={filters.sort} onChange={set("sort")}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Name A to Z</option>
          </select>
        </div>
        <div className="col-sm-6 col-lg-3">
          {active && (
            <button type="button" className="btn btn-link text-secondary" onClick={onClear}>
              Clear filters
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
