import { STATUSES, STATUS_COLOR } from "../constants.js";

const ICONS = {
  users: (
    <>
      <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" />
      <circle cx="10" cy="8" r="3.5" />
      <path d="M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.7a3.5 3.5 0 0 1 0 6.6" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.8 2.8L16 9.7" />
    </>
  ),
  trend: (
    <>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </>
  ),
  unassigned: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" />
      <path d="m17 3 4 4m0-4-4 4" />
    </>
  ),
};

function Kpi({ label, value, hint, tone, icon }) {
  return (
    <div className="col-6 col-lg-3">
      <div className={`card h-100 shadow-sm hover-card tint-${tone}`}>
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div className="text-secondary small fw-semibold">{label}</div>
            <span className="kpi-chip" aria-hidden="true">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {ICONS[icon]}
              </svg>
            </span>
          </div>
          <div className="kpi-value">{value}</div>
          <div className="text-secondary small mt-1">{hint}</div>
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
        <Kpi label="Total leads" value={total} hint={`${data.by_status.New} new`} tone="blue" icon="users" />
        <Kpi
          label="Converted leads"
          value={data.converted_leads}
          hint={total ? `of ${total} leads` : "No leads yet"}
          tone="green"
          icon="check"
        />
        <Kpi label="Conversion rate" value={`${data.conversion_rate}%`} hint="Converted ÷ total" tone="amber" icon="trend" />
        <Kpi
          label="Unassigned"
          value={data.unassigned_leads}
          hint={data.unassigned_leads ? "Need an owner" : "All assigned"}
          tone={data.unassigned_leads ? "rose" : "cyan"}
          icon="unassigned"
        />
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card h-100 shadow-sm hover-card">
            <div className="card-body">
              <h2 className="h6 mb-3">Pipeline</h2>
              <div className="progress mb-3" style={{ height: 12 }} role="img" aria-label="Leads by status">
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
                  <li
                    key={s}
                    className="pipeline-row d-flex justify-content-between"
                    style={{ "--row-tint": `var(--bs-${STATUS_COLOR[s]}-bg-subtle, #eef4f1)` }}
                  >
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
          <div className="card h-100 shadow-sm hover-card">
            <div className="card-body">
              <h2 className="h6 mb-3">Team workload</h2>
              {data.by_employee.length === 0 ? (
                <p className="text-secondary small mb-0">Add employees under Team to assign leads.</p>
              ) : (
                <table className="table table-sm align-middle mb-0 workload-table">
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
                        <td className="fw-semibold">{e.name}</td>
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
          <div className="card h-100 shadow-sm hover-card">
            <div className="card-body">
              <h2 className="h6 mb-3">Lead sources</h2>
              {sources.length === 0 ? (
                <p className="text-secondary small mb-0">Sources appear once you add leads.</p>
              ) : (
                sources.map(([name, n]) => (
                  <div key={name} className="source-row">
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-semibold">{name}</span>
                      <span className="text-secondary">{n}</span>
                    </div>
                    <div className="progress" style={{ height: 6 }}>
                      <div className="progress-bar" style={{ width: `${(n / topSource) * 100}%` }} />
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