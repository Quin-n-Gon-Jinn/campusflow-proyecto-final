const express = require('express');
const { readDb, writeDb, nextId } = require('../services/dataStore');

const router = express.Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get('/', (req, res) => {
  const db = readDb();
  const eventId = req.query.eventId ? parseId(req.query.eventId) : null;

  let enrollments = db.enrollments;
  if (eventId) enrollments = enrollments.filter((item) => item.eventId === eventId);

  const result = enrollments.map((enrollment) => ({
    ...enrollment,
    event: db.events.find((item) => item.id === enrollment.eventId) || null,
    participant: db.participants.find((item) => item.id === enrollment.participantId) || null,
  }));

  res.status(200).json(result);
});

router.post('/', (req, res) => {
  const eventId = parseId(req.body.eventId);
  const participantId = parseId(req.body.participantId);

  if (!eventId || !participantId) {
    return res.status(400).json({ message: 'Debe seleccionar un evento y un participante.' });
  }

  const db = readDb();
  const event = db.events.find((item) => item.id === eventId);
  const participant = db.participants.find((item) => item.id === participantId);

  if (!event) return res.status(404).json({ message: 'Evento no encontrado.' });
  if (!participant) return res.status(404).json({ message: 'Participante no encontrado.' });
  if (event.status === 'Cancelado') {
    return res.status(409).json({ message: 'No se permiten inscripciones en un evento cancelado.' });
  }

  const duplicate = db.enrollments.some(
    (item) => item.eventId === eventId && item.participantId === participantId
  );
  if (duplicate) {
    return res.status(409).json({ message: 'El participante ya está inscrito en este evento.' });
  }

  const enrolledCount = db.enrollments.filter((item) => item.eventId === eventId).length;
  if (enrolledCount >= event.capacity) {
    return res.status(409).json({ message: 'El evento alcanzó su capacidad máxima.' });
  }

  const enrollment = {
    id: nextId(db.enrollments),
    eventId,
    participantId,
    registeredAt: new Date().toISOString(),
  };

  db.enrollments.push(enrollment);
  writeDb(db);
  return res.status(201).json({ enrollment, event, participant });
});

router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const db = readDb();
  const exists = db.enrollments.some((item) => item.id === id);

  if (!exists) return res.status(404).json({ message: 'Inscripción no encontrada.' });

  db.enrollments = db.enrollments.filter((item) => item.id !== id);
  writeDb(db);
  return res.status(204).send();
});

module.exports = router;
