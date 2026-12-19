import { STATUSES, STATUS_COLOR } from "../constants.js";

function Kpi({ label, value, hint }) {
  return (
    <div className="col-6 col-lg-3">
      <div className="card h-100 shadow-sm border-0">
        <div className="card-body">
          <div className="text-secondary small">{label}</div>
          <div className="kpi-value">{value}</div>
          <div className="text-secondary small">{hint}</div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({ data }) {
  if (!data) {
    return <div className="text-secondary py-3">Loading dashboard…</div>;
  }
  const total = data.total_leads;
  const sources = Object.entries(data.by_source)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  const topSource = sources.length ? sources[0][1] : 1;

  return (
    <section aria-label="Dashboard" className="mb-4">
      <div className="row g-3 mb-3">
        <Kpi label="Total leads" value={total} hint={`${data.by_status.New} new`} />
        <Kpi
          label="Converted leads"
          value={data.converted_leads}
          hint={total ? `of ${total} leads` : "No leads yet"}
        />
        <Kpi label="Conversion rate" value={`${data.conversion_rate}%`} hint="Converted ÷ total" />
        <Kpi
          label="Unassigned"
          value={data.unassigned_leads}
          hint={data.unassigned_leads ? "Need an owner" : "All assigned"}
        />
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <h2 className="h6 mb-3">Pipeline</h2>
              <div className="progress mb-3" style={{ height: 14 }} role="img" aria-label="Leads by status">
                {STATUSES.map((s) =>
                  data.by_status[s] ? (
                    <div
                      key={s}
                      className={`progress-bar bg-${STATUS_COLOR[s]}`}
                      style={{ width: `${(data.by_status[s] / total) * 100}%` }}
                    />
                  ) : null
                )}
              </div>
              <ul className="list-unstyled mb-0">
                {STATUSES.map((s) => (
                  <li key={s} className="d-flex justify-content-between py-1">
                    <span>
                      <span className={`legend-dot bg-${STATUS_COLOR[s]}`} />
                      {s}
                    </span>
                    <span className="text-secondary">
                      {data.by_status[s]} · {total ? Math.round((data.by_status[s] / total) * 100) : 0}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <h2 className="h6 mb-3">Team workload</h2>
              {data.by_employee.length === 0 ? (
                <p className="text-secondary small mb-0">Add employees under Team to assign leads.</p>
              ) : (
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr className="text-secondary small">
                      <th>Employee</th>
                      <th className="text-end">Leads</th>
                      <th className="text-end">Converted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.by_employee.map((e) => (
                      <tr key={e.id}>
                        <td>{e.name}</td>
                        <td className="text-end">{e.total}</td>
                        <td className="text-end">{e.converted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
              <h2 className="h6 mb-3">Lead sources</h2>
              {sources.length === 0 ? (
                <p className="text-secondary small mb-0">Sources appear once you add leads.</p>
              ) : (
                sources.map(([name, n]) => (
                  <div key={name} className="mb-2">
                    <div className="d-flex justify-content-between small">
                      <span>{name}</span>
                      <span className="text-secondary">{n}</span>
                    </div>
                    <div className="progress" style={{ height: 6 }}>
                      <div className="progress-bar bg-dark" style={{ width: `${(n / topSource) * 100}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
