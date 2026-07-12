import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';
import { getEvents } from '../services/eventService';
import { getParticipants } from '../services/participantService';
import { getEnrollments } from '../services/enrollmentService';

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(`${value}T00:00:00`)
  );
}

export default function DashboardPage() {
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const [eventData, participantData, enrollmentData] = await Promise.all([
          getEvents(),
          getParticipants(),
          getEnrollments(),
        ]);
        setEvents(eventData);
        setParticipants(participantData);
        setEnrollments(enrollmentData);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((event) => event.status !== 'Cancelado' && event.status !== 'Finalizado')
        .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
        .slice(0, 4),
    [events]
  );

  if (loading) return <LoadingSpinner label="Preparando el panel principal..." />;

  return (
    <>
      <PageHeader
        title="Panel principal"
        description="Resumen general de los eventos académicos y sus participantes."
        action={<Link className="btn btn-primary" to="/eventos">Gestionar eventos</Link>}
      />

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard title="Eventos" value={events.length} helper="Registrados en la plataforma" accent="primary" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard title="Participantes" value={participants.length} helper="Estudiantes y docentes" accent="success" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard title="Inscripciones" value={enrollments.length} helper="Participaciones confirmadas" accent="warning" />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard title="Próximos" value={upcomingEvents.length} helper="Eventos por realizar" accent="info" />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <section className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 mb-0">Próximos eventos</h2>
                <Link to="/eventos" className="small text-decoration-none">Ver todos</Link>
              </div>

              {upcomingEvents.length === 0 ? (
                <EmptyState title="No hay eventos próximos" message="Registre un evento para empezar." />
              ) : (
                <div className="vstack gap-3">
                  {upcomingEvents.map((event) => (
                    <article className="event-summary rounded-3 p-3" key={event.id}>
                      <div className="d-flex flex-column flex-md-row justify-content-between gap-2">
                        <div>
                          <span className="badge text-bg-primary-subtle text-primary-emphasis mb-2">{event.type}</span>
                          <h3 className="h6 mb-1">{event.title}</h3>
                          <p className="small text-secondary mb-0">{event.location}</p>
                        </div>
                        <div className="text-md-end small">
                          <strong className="d-block">{formatDate(event.date)}</strong>
                          <span className="text-secondary">{event.time}</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-4">
          <section className="card border-0 shadow-sm h-100">
            <div className="card-body p-4">
              <h2 className="h5 mb-3">Accesos rápidos</h2>
              <div className="d-grid gap-2">
                <Link to="/eventos" className="btn btn-outline-primary text-start">Registrar un evento</Link>
                <Link to="/participantes" className="btn btn-outline-primary text-start">Registrar participante</Link>
                <Link to="/inscripciones" className="btn btn-outline-primary text-start">Crear una inscripción</Link>
              </div>
              <hr className="my-4" />
              <p className="small text-secondary mb-0">
                La información se obtiene mediante la API REST del backend y se actualiza después de cada operación.
              </p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
