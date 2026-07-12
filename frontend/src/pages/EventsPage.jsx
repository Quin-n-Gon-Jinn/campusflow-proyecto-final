import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';
import EventForm from '../components/EventForm';
import LoadingSpinner from '../components/LoadingSpinner';
import SearchInput from '../components/SearchInput';
import { createEvent, deleteEvent, getEvents, updateEvent } from '../services/eventService';

function formatDate(value) {
  return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(
    new Date(`${value}T00:00:00`)
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  async function loadEvents() {
    try {
      setLoading(true);
      setError('');
      setEvents(await getEvents());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  const filteredEvents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchesSearch = !term || [event.title, event.location, event.description]
        .some((value) => String(value || '').toLowerCase().includes(term));
      const matchesType = typeFilter === 'Todos' || event.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [events, search, typeFilter]);

  function openCreateForm() {
    setEditing(null);
    setShowForm(true);
    setSuccess('');
    setError('');
  }

  function openEditForm(event) {
    setEditing(event);
    setShowForm(true);
    setSuccess('');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSave(payload) {
    try {
      setSaving(true);
      setError('');
      if (editing) {
        await updateEvent(editing.id, payload);
        setSuccess('Evento actualizado correctamente.');
      } else {
        await createEvent(payload);
        setSuccess('Evento registrado correctamente.');
      }
      setShowForm(false);
      setEditing(null);
      await loadEvents();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(event) {
    const confirmed = window.confirm(`¿Desea eliminar el evento “${event.title}”?`);
    if (!confirmed) return;

    try {
      setError('');
      await deleteEvent(event.id);
      setSuccess('Evento eliminado correctamente.');
      await loadEvents();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Gestión de eventos"
        description="Registre, consulte, busque, actualice y elimine eventos académicos."
        action={<button className="btn btn-primary" onClick={openCreateForm}>Nuevo evento</button>}
      />

      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {showForm && (
        <section className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h2 className="h5 mb-3">{editing ? 'Editar evento' : 'Registrar evento'}</h2>
            <EventForm
              initialData={editing}
              onSubmit={handleSave}
              onCancel={() => { setShowForm(false); setEditing(null); }}
              saving={saving}
            />
          </div>
        </section>
      )}

      <section className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div className="row g-3 align-items-end mb-4">
            <div className="col-12 col-lg-8">
              <label className="form-label" htmlFor="event-search">Buscar eventos</label>
              <SearchInput value={search} onChange={setSearch} placeholder="Buscar por título, lugar o descripción" />
            </div>
            <div className="col-12 col-lg-4">
              <label className="form-label" htmlFor="type-filter">Filtrar por tipo</label>
              <select id="type-filter" className="form-select" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option>Todos</option>
                <option>Conferencia</option>
                <option>Taller</option>
                <option>Seminario</option>
                <option>Webinar</option>
                <option>Actividad académica</option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Consultando eventos..." />
          ) : filteredEvents.length === 0 ? (
            <EmptyState
              title="No se encontraron eventos"
              message={events.length ? 'Cambie los criterios de búsqueda.' : 'Registre el primer evento de la plataforma.'}
              action={!events.length ? <button className="btn btn-primary" onClick={openCreateForm}>Registrar evento</button> : null}
            />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Evento</th>
                    <th>Fecha y hora</th>
                    <th>Lugar</th>
                    <th>Inscritos</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <strong className="d-block">{event.title}</strong>
                        <span className="small text-secondary">{event.type}</span>
                      </td>
                      <td>
                        <span className="d-block">{formatDate(event.date)}</span>
                        <span className="small text-secondary">{event.time}</span>
                      </td>
                      <td>{event.location}</td>
                      <td>{event.enrolledCount} / {event.capacity}</td>
                      <td><span className="badge rounded-pill text-bg-light border">{event.status}</span></td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEditForm(event)}>Editar</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(event)}>Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
