import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import { getEvents } from '../services/eventService';
import { getParticipants } from '../services/participantService';
import { createEnrollment, deleteEnrollment, getEnrollments } from '../services/enrollmentService';

function formatDateTime(value) {
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(value));
}

export default function EnrollmentsPage() {
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [eventId, setEventId] = useState('');
  const [participantId, setParticipantId] = useState('');
  const [filterEventId, setFilterEventId] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadData() {
    try {
      setLoading(true);
      setError('');
      const [eventData, participantData, enrollmentData] = await Promise.all([
        getEvents(), getParticipants(), getEnrollments(),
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

  useEffect(() => {
    loadData();
  }, []);

  const filteredEnrollments = useMemo(
    () => filterEventId === 'Todos'
      ? enrollments
      : enrollments.filter((item) => item.eventId === Number(filterEventId)),
    [enrollments, filterEventId]
  );

  async function handleSubmit(event) {
    event.preventDefault();
    if (!eventId || !participantId) {
      setError('Seleccione un evento y un participante.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await createEnrollment({ eventId: Number(eventId), participantId: Number(participantId) });
      setSuccess('Inscripción registrada correctamente.');
      setParticipantId('');
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(enrollment) {
    if (!window.confirm('¿Desea cancelar esta inscripción?')) return;
    try {
      await deleteEnrollment(enrollment.id);
      setSuccess('Inscripción cancelada correctamente.');
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Gestión de inscripciones"
        description="Inscriba participantes en eventos y consulte la relación de asistentes."
      />

      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      <div className="row g-4">
        <div className="col-12 col-xl-4">
          <section className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="h5 mb-3">Nueva inscripción</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="enrollment-event">Evento</label>
                  <select id="enrollment-event" className="form-select" value={eventId} onChange={(event) => setEventId(event.target.value)}>
                    <option value="">Seleccione un evento</option>
                    {events.filter((item) => item.status !== 'Cancelado').map((item) => (
                      <option key={item.id} value={item.id}>{item.title}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="enrollment-participant">Participante</label>
                  <select id="enrollment-participant" className="form-select" value={participantId} onChange={(event) => setParticipantId(event.target.value)}>
                    <option value="">Seleccione un participante</option>
                    {participants.map((item) => (
                      <option key={item.id} value={item.id}>{item.firstName} {item.lastName}</option>
                    ))}
                  </select>
                </div>

                <button className="btn btn-primary w-100" type="submit" disabled={saving || !events.length || !participants.length}>
                  {saving ? 'Registrando...' : 'Confirmar inscripción'}
                </button>
              </form>
              {(!events.length || !participants.length) && !loading && (
                <p className="small text-secondary mt-3 mb-0">Primero debe existir al menos un evento y un participante.</p>
              )}
            </div>
          </section>
        </div>

        <div className="col-12 col-xl-8">
          <section className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
                <div>
                  <h2 className="h5 mb-1">Participantes inscritos</h2>
                  <p className="small text-secondary mb-0">Consulte y filtre las inscripciones registradas.</p>
                </div>
                <div>
                  <label className="form-label" htmlFor="enrollment-filter">Filtrar por evento</label>
                  <select id="enrollment-filter" className="form-select" value={filterEventId} onChange={(event) => setFilterEventId(event.target.value)}>
                    <option>Todos</option>
                    {events.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </select>
                </div>
              </div>

              {loading ? (
                <LoadingSpinner label="Consultando inscripciones..." />
              ) : filteredEnrollments.length === 0 ? (
                <EmptyState title="No hay inscripciones" message="Registre una inscripción utilizando el formulario." />
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Participante</th>
                        <th>Evento</th>
                        <th>Fecha de registro</th>
                        <th className="text-end">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEnrollments.map((enrollment) => (
                        <tr key={enrollment.id}>
                          <td>
                            <strong className="d-block">{enrollment.participant?.firstName} {enrollment.participant?.lastName}</strong>
                            <span className="small text-secondary">{enrollment.participant?.code}</span>
                          </td>
                          <td>{enrollment.event?.title}</td>
                          <td>{formatDateTime(enrollment.registeredAt)}</td>
                          <td className="text-end">
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(enrollment)}>Cancelar</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
