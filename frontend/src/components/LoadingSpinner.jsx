export default function LoadingSpinner({ label = 'Cargando información...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5" role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <span className="mt-3 text-secondary">{label}</span>
    </div>
  );
}
