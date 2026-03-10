import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Overview", end: true },
  { to: "/patients", label: "Patients" },
  { to: "/medications", label: "Medications" },
  { to: "/prescriptions", label: "Prescriptions" },
];

export function AppLayout() {
  return (
    <div className="shell">
      <aside className="shell__sidebar">
        <div className="brand-card">
          <p className="brand-card__eyebrow">Cohort360 exercise</p>
          <h1>Medical workspace</h1>
          <p>
            Data-oriented React client for the Django API. The UI stays honest about what the
            backend can actually do.
          </p>
        </div>

        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav__link${isActive ? " nav__link--active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-note">
          <p className="sidebar-note__title">Backend limits</p>
          <p>No pagination, no global search, no reliable server-side sorting. Filters are real.</p>
        </div>
      </aside>

      <div className="shell__content">
        <Outlet />
      </div>
    </div>
  );
}
