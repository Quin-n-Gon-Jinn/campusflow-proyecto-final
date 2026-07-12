import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <p className="display-1 fw-bold text-primary mb-0">404</p>
      <h1 className="h3">Página no encontrada</h1>
      <p className="text-secondary">La dirección solicitada no existe en CampusFlow.</p>
      <Link className="btn btn-primary" to="/dashboard">Volver al inicio</Link>
    </div>
  );
}
