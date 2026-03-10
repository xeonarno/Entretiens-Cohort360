import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

import { ErrorState } from "../../components/ui/ErrorState";
import { LoadingState } from "../../components/ui/LoadingState";
import { apiFetch } from "../../lib/api/client";
import type { ApiRootPayload } from "../../lib/api/types";

const routeCards = [
  {
    title: "Patients",
    description: "Search by last name, first name, or birth date without preloading thousands of rows.",
    to: "/patients",
  },
  {
    title: "Medications",
    description: "Explore the catalog by code, label, and backend-supported status.",
    to: "/medications",
  },
  {
    title: "Prescriptions",
    description: "Main workspace with real filters, clickable cells, and async relation pickers.",
    to: "/prescriptions",
  },
];

export function HomePage() {
  const rootQuery = useQuery({
    queryKey: ["api-root"],
    queryFn: () => apiFetch<ApiRootPayload>("/"),
  });

  return (
    <div className="page-stack">
      <section className="hero">
        <div>
          <p className="eyebrow">Frontend delivery</p>
          <h2>Prescription workspace built against the actual Django contract</h2>
          <p className="hero__lead">
            The app leans on backend reality: no fake server-side sorting, no giant selects for
            relations, and no invented prescription fields.
          </p>
        </div>
        <div className="hero__badge-grid">
          <span className="badge">React 18+</span>
          <span className="badge">TypeScript</span>
          <span className="badge">React Router</span>
          <span className="badge">TanStack Query</span>
          <span className="badge">React Hook Form</span>
        </div>
      </section>

      {rootQuery.isLoading ? <LoadingState title="Contacting backend" /> : null}
      {rootQuery.isError ? (
        <ErrorState
          title="Backend entrypoint unavailable"
          message="Start the Django server on port 8000 before using the frontend."
          onRetry={() => rootQuery.refetch()}
        />
      ) : null}

      {rootQuery.data ? (
        <section className="panel-grid">
          {routeCards.map((card) => (
            <article key={card.to} className="panel-card">
              <p className="eyebrow">Route</p>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <Link className="button button--primary" to={card.to}>
                Open {card.title}
              </Link>
            </article>
          ))}
        </section>
      ) : null}

      <section className="panel-card">
        <p className="eyebrow">Known backend limits</p>
        <ul className="feature-list">
          <li>No pagination response wrapper is exposed by the API.</li>
          <li>No reliable server-side ordering behavior is exposed by the current endpoints.</li>
          <li>Patient and medication pages stay exploration-focused rather than full CRUD screens.</li>
          <li>The prescriptions page remains the main data workspace.</li>
        </ul>
      </section>
    </div>
  );
}
