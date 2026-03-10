interface EmptyStateProps {
  title: string;
  message: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="state-card">
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
