const express = require('express');
const { readDb, writeDb, nextId } = require('../services/dataStore');

const router = express.Router();

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateEvent(payload) {
  const errors = {};
  const capacity = Number(payload.capacity);

  if (!String(payload.title || '').trim()) errors.title = 'El título es obligatorio.';
  if (!String(payload.type || '').trim()) errors.type = 'El tipo de evento es obligatorio.';
  if (!String(payload.date || '').trim()) errors.date = 'La fecha es obligatoria.';
  if (!String(payload.time || '').trim()) errors.time = 'La hora es obligatoria.';
  if (!String(payload.location || '').trim()) errors.location = 'El lugar es obligatorio.';
  if (!Number.isFinite(capacity) || capacity <= 0) {
    errors.capacity = 'La capacidad debe ser mayor que cero.';
  }

  return errors;
}

router.get('/', (req, res) => {
  const db = readDb();
  const search = normalize(req.query.search);
  const type = normalize(req.query.type);

  let events = db.events;

  if (search) {
    events = events.filter((event) =>
      [event.title, event.description, event.location]
        .map(normalize)
        .some((value) => value.includes(search))
    );
  }

  if (type) {
    events = events.filter((event) => normalize(event.type) === type);
  }

  const eventsWithCount = events.map((event) => ({
    ...event,
    enrolledCount: db.enrollments.filter((item) => item.eventId === event.id).length,
  }));

  res.status(200).json(eventsWithCount);
});

router.get('/:id/participants', (req, res) => {
  const id = parseId(req.params.id);
  const db = readDb();
  const event = db.events.find((item) => item.id === id);

  if (!event) return res.status(404).json({ message: 'Evento no encontrado.' });

  const participants = db.enrollments
    .filter((item) => item.eventId === id)
    .map((enrollment) => {
      const participant = db.participants.find((item) => item.id === enrollment.participantId);
      return participant
        ? { ...participant, enrollmentId: enrollment.id, registeredAt: enrollment.registeredAt }
        : null;
    })
    .filter(Boolean);

  return res.status(200).json({ event, participants });
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const db = readDb();
  const event = db.events.find((item) => item.id === id);

  if (!event) return res.status(404).json({ message: 'Evento no encontrado.' });

  return res.status(200).json({
    ...event,
    enrolledCount: db.enrollments.filter((item) => item.eventId === id).length,
  });
});

router.post('/', (req, res) => {
  const errors = validateEvent(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Datos del evento no válidos.', errors });
  }

  const db = readDb();
  const duplicate = db.events.some(
    (event) =>
      normalize(event.title) === normalize(req.body.title) &&
      event.date === req.body.date &&
      event.time === req.body.time
  );

  if (duplicate) {
    return res.status(409).json({ message: 'Ya existe un evento con el mismo título, fecha y hora.' });
  }

  const event = {
    id: nextId(db.events),
    title: String(req.body.title).trim(),
    description: String(req.body.description || '').trim(),
    type: String(req.body.type).trim(),
    date: String(req.body.date).trim(),
    time: String(req.body.time).trim(),
    location: String(req.body.location).trim(),
    capacity: Number(req.body.capacity),
    status: String(req.body.status || 'Próximo').trim(),
  };

  db.events.push(event);
  writeDb(db);
  return res.status(201).json(event);
});

router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const errors = validateEvent(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Datos del evento no válidos.', errors });
  }

  const db = readDb();
  const index = db.events.findIndex((item) => item.id === id);
  if (index === -1) return res.status(404).json({ message: 'Evento no encontrado.' });

  const enrolledCount = db.enrollments.filter((item) => item.eventId === id).length;
  if (Number(req.body.capacity) < enrolledCount) {
    return res.status(409).json({
      message: `La capacidad no puede ser menor que los ${enrolledCount} participantes inscritos.`,
    });
  }

  const duplicate = db.events.some(
    (event) =>
      event.id !== id &&
      normalize(event.title) === normalize(req.body.title) &&
      event.date === req.body.date &&
      event.time === req.body.time
  );

  if (duplicate) {
    return res.status(409).json({ message: 'Ya existe otro evento con el mismo título, fecha y hora.' });
  }

  const updated = {
    ...db.events[index],
    title: String(req.body.title).trim(),
    description: String(req.body.description || '').trim(),
    type: String(req.body.type).trim(),
    date: String(req.body.date).trim(),
    time: String(req.body.time).trim(),
    location: String(req.body.location).trim(),
    capacity: Number(req.body.capacity),
    status: String(req.body.status || 'Próximo').trim(),
  };

  db.events[index] = updated;
  writeDb(db);
  return res.status(200).json(updated);
});

router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const db = readDb();
  const exists = db.events.some((item) => item.id === id);

  if (!exists) return res.status(404).json({ message: 'Evento no encontrado.' });

  db.events = db.events.filter((item) => item.id !== id);
  db.enrollments = db.enrollments.filter((item) => item.eventId !== id);
  writeDb(db);
  return res.status(204).send();
});

module.exports = router;
