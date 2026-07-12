import { useEffect, useState } from 'react';

const initialValues = {
  title: '',
  description: '',
  type: 'Conferencia',
  date: '',
  time: '',
  location: '',
  capacity: 50,
  status: 'Próximo',
};

export default function EventForm({ initialData, onSubmit, onCancel, saving = false }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(initialData ? { ...initialValues, ...initialData } : initialValues);
    setErrors({});
  }, [initialData]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function validate() {
    const nextErrors = {};
    if (!values.title.trim()) nextErrors.title = 'Ingrese el título del evento.';
    if (!values.date) nextErrors.date = 'Seleccione una fecha.';
    if (!values.time) nextErrors.time = 'Seleccione una hora.';
    if (!values.location.trim()) nextErrors.location = 'Ingrese el lugar.';
    if (!Number(values.capacity) || Number(values.capacity) < 1) {
      nextErrors.capacity = 'La capacidad debe ser mayor que cero.';
    }
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    await onSubmit({ ...values, capacity: Number(values.capacity) });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12 col-lg-8">
          <label className="form-label" htmlFor="event-title">Título *</label>
          <input
            id="event-title"
            name="title"
            className={`form-control ${errors.title ? 'is-invalid' : ''}`}
            value={values.title}
            onChange={handleChange}
            maxLength={100}
          />
          {errors.title && <div className="invalid-feedback">{errors.title}</div>}
        </div>

        <div className="col-12 col-lg-4">
          <label className="form-label" htmlFor="event-type">Tipo *</label>
          <select id="event-type" name="type" className="form-select" value={values.type} onChange={handleChange}>
            <option>Conferencia</option>
            <option>Taller</option>
            <option>Seminario</option>
            <option>Webinar</option>
            <option>Actividad académica</option>
          </select>
        </div>

        <div className="col-12">
          <label className="form-label" htmlFor="event-description">Descripción</label>
          <textarea
            id="event-description"
            name="description"
            className="form-control"
            rows="3"
            value={values.description}
            onChange={handleChange}
            maxLength={400}
          />
        </div>

        <div className="col-12 col-md-4">
          <label className="form-label" htmlFor="event-date">Fecha *</label>
          <input
            id="event-date"
            name="date"
            type="date"
            className={`form-control ${errors.date ? 'is-invalid' : ''}`}
            value={values.date}
            onChange={handleChange}
          />
          {errors.date && <div className="invalid-feedback">{errors.date}</div>}
        </div>

        <div className="col-12 col-md-4">
          <label className="form-label" htmlFor="event-time">Hora *</label>
          <input
            id="event-time"
            name="time"
            type="time"
            className={`form-control ${errors.time ? 'is-invalid' : ''}`}
            value={values.time}
            onChange={handleChange}
          />
          {errors.time && <div className="invalid-feedback">{errors.time}</div>}
        </div>

        <div className="col-12 col-md-4">
          <label className="form-label" htmlFor="event-capacity">Capacidad *</label>
          <input
            id="event-capacity"
            name="capacity"
            type="number"
            min="1"
            className={`form-control ${errors.capacity ? 'is-invalid' : ''}`}
            value={values.capacity}
            onChange={handleChange}
          />
          {errors.capacity && <div className="invalid-feedback">{errors.capacity}</div>}
        </div>

        <div className="col-12 col-md-8">
          <label className="form-label" htmlFor="event-location">Lugar *</label>
          <input
            id="event-location"
            name="location"
            className={`form-control ${errors.location ? 'is-invalid' : ''}`}
            value={values.location}
            onChange={handleChange}
          />
          {errors.location && <div className="invalid-feedback">{errors.location}</div>}
        </div>

        <div className="col-12 col-md-4">
          <label className="form-label" htmlFor="event-status">Estado</label>
          <select id="event-status" name="status" className="form-select" value={values.status} onChange={handleChange}>
            <option>Próximo</option>
            <option>En curso</option>
            <option>Finalizado</option>
            <option>Cancelado</option>
          </select>
        </div>
      </div>

      <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando...' : initialData ? 'Actualizar evento' : 'Registrar evento'}
        </button>
      </div>
    </form>
  );
}
