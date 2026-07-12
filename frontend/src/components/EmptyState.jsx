export default function EmptyState({ title = 'No hay registros', message, action }) {
  return (
    <div className="empty-state text-center p-5 rounded-4">
      <div className="empty-state-icon mb-3" aria-hidden="true">◎</div>
      <h2 className="h5">{title}</h2>
      <p className="text-secondary mb-3">{message}</p>
      {action}
    </div>
  );
}
