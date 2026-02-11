export function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div className="spinner-container">
      <div className="spinner" />
      {message && <p className="spinner-message">{message}</p>}
    </div>
  );
}
