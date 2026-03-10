interface StatusPillProps {
  label: string;
  tone: "success" | "warning" | "danger";
  interactive?: boolean;
}

export function StatusPill({ label, tone, interactive = false }: StatusPillProps) {
  return (
    <span
      className={`status-pill status-pill--${tone}${interactive ? " status-pill--interactive" : ""}`}
    >
      {label}
    </span>
  );
}
