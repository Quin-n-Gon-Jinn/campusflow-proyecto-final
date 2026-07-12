import { useEffect, useMemo, useState } from 'react';
import PageHeader from '../components/PageHeader';
import AlertMessage from '../components/AlertMessage';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ParticipantForm from '../components/ParticipantForm';
import SearchInput from '../components/SearchInput';
import { createParticipant, deleteParticipant, getParticipants, updateParticipant } from '../services/participantService';

export default function ParticipantsPage() {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  async function loadParticipants() {
    try {
      setLoading(true);
      setError('');
      setParticipants(await getParticipants());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadParticipants();
  }, []);

  const filteredParticipants = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return participants;
    return participants.filter((participant) =>
      [participant.firstName, participant.lastName, participant.email, participant.code]
        .some((value) => String(value || '').toLowerCase().includes(term))
    );
  }, [participants, search]);

  function openCreateForm() {
    setEditing(null);
    setShowForm(true);
    setError('');
    setSuccess('');
  }

  function openEditForm(participant) {
    setEditing(participant);
    setShowForm(true);
    setError('');
    setSuccess('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSave(payload) {
    try {
      setSaving(true);
      if (editing) {
        await updateParticipant(editing.id, payload);
        setSuccess('Participante actualizado correctamente.');
      } else {
        await createParticipant(payload);
        setSuccess('Participante registrado correctamente.');
      }
      setShowForm(false);
      setEditing(null);
      await loadParticipants();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(participant) {
    if (!window.confirm(`¿Desea eliminar a ${participant.firstName} ${participant.lastName}?`)) return;

    try {
      await deleteParticipant(participant.id);
      setSuccess('Participante eliminado correctamente.');
      await loadParticipants();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <PageHeader
        title="Gestión de participantes"
        description="Administre estudiantes y docentes que participan en las actividades académicas."
        action={<button className="btn btn-primary" onClick={openCreateForm}>Nuevo participante</button>}
      />

      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      {showForm && (
        <section className="card border-0 shadow-sm mb-4">
          <div className="card-body p-4">
            <h2 className="h5 mb-3">{editing ? 'Editar participante' : 'Registrar participante'}</h2>
            <ParticipantForm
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
          <div className="mb-4">
            <label className="form-label" htmlFor="participant-search">Buscar participantes</label>
            <SearchInput value={search} onChange={setSearch} placeholder="Buscar por nombre, correo o código" />
          </div>

          {loading ? (
            <LoadingSpinner label="Consultando participantes..." />
          ) : filteredParticipants.length === 0 ? (
            <EmptyState
              title="No se encontraron participantes"
              message={participants.length ? 'Cambie el criterio de búsqueda.' : 'Registre al primer participante.'}
              action={!participants.length ? <button className="btn btn-primary" onClick={openCreateForm}>Registrar participante</button> : null}
            />
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Participante</th>
                    <th>Correo</th>
                    <th>Código</th>
                    <th>Tipo</th>
                    <th>Inscripciones</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredParticipants.map((participant) => (
                    <tr key={participant.id}>
                      <td><strong>{participant.firstName} {participant.lastName}</strong></td>
                      <td>{participant.email}</td>
                      <td>{participant.code}</td>
                      <td><span className="badge text-bg-primary-subtle text-primary-emphasis">{participant.type}</span></td>
                      <td>{participant.enrollmentCount}</td>
                      <td className="text-end text-nowrap">
                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEditForm(participant)}>Editar</button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(participant)}>Eliminar</button>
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
