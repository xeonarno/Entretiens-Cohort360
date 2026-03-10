interface LoadingStateProps {
  title: string;
  message?: string;
}

export function LoadingState({ title, message }: LoadingStateProps) {
  return (
    <div className="state-card">
      <div className="spinner" />
      <h3>{title}</h3>
      {message ? <p>{message}</p> : null}
    </div>
  );
}
