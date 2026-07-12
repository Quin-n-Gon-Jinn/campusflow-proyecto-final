import { useEffect, useState } from 'react';

const initialValues = {
  firstName: '',
  lastName: '',
  email: '',
  code: '',
  type: 'Estudiante',
};

export default function ParticipantForm({ initialData, onSubmit, onCancel, saving = false }) {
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
    if (!values.firstName.trim()) nextErrors.firstName = 'Ingrese los nombres.';
    if (!values.lastName.trim()) nextErrors.lastName = 'Ingrese los apellidos.';
    if (!values.email.trim()) nextErrors.email = 'Ingrese el correo.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) nextErrors.email = 'Ingrese un correo válido.';
    if (!values.code.trim()) nextErrors.code = 'Ingrese el código.';
    return nextErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    await onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="participant-firstName">Nombres *</label>
          <input
            id="participant-firstName"
            name="firstName"
            className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
            value={values.firstName}
            onChange={handleChange}
          />
          {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
        </div>

        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="participant-lastName">Apellidos *</label>
          <input
            id="participant-lastName"
            name="lastName"
            className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
            value={values.lastName}
            onChange={handleChange}
          />
          {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
        </div>

        <div className="col-12 col-md-6">
          <label className="form-label" htmlFor="participant-email">Correo institucional *</label>
          <input
            id="participant-email"
            name="email"
            type="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            value={values.email}
            onChange={handleChange}
          />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>

        <div className="col-12 col-md-3">
          <label className="form-label" htmlFor="participant-code">Código *</label>
          <input
            id="participant-code"
            name="code"
            className={`form-control ${errors.code ? 'is-invalid' : ''}`}
            value={values.code}
            onChange={handleChange}
          />
          {errors.code && <div className="invalid-feedback">{errors.code}</div>}
        </div>

        <div className="col-12 col-md-3">
          <label className="form-label" htmlFor="participant-type">Tipo</label>
          <select id="participant-type" name="type" className="form-select" value={values.type} onChange={handleChange}>
            <option>Estudiante</option>
            <option>Docente</option>
          </select>
        </div>
      </div>

      <div className="d-flex flex-column flex-sm-row justify-content-end gap-2 mt-4">
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando...' : initialData ? 'Actualizar participante' : 'Registrar participante'}
        </button>
      </div>
    </form>
  );
}
