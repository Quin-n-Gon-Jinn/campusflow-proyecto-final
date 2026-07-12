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

function validateParticipant(payload) {
  const errors = {};
  const email = String(payload.email || '').trim();

  if (!String(payload.firstName || '').trim()) errors.firstName = 'Los nombres son obligatorios.';
  if (!String(payload.lastName || '').trim()) errors.lastName = 'Los apellidos son obligatorios.';
  if (!email) errors.email = 'El correo es obligatorio.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'El correo no es válido.';
  if (!String(payload.code || '').trim()) errors.code = 'El código es obligatorio.';
  if (!['Estudiante', 'Docente'].includes(payload.type)) {
    errors.type = 'El tipo debe ser Estudiante o Docente.';
  }

  return errors;
}

router.get('/', (req, res) => {
  const db = readDb();
  const search = normalize(req.query.search);

  let participants = db.participants;
  if (search) {
    participants = participants.filter((participant) =>
      [participant.firstName, participant.lastName, participant.email, participant.code]
        .map(normalize)
        .some((value) => value.includes(search))
    );
  }

  const result = participants.map((participant) => ({
    ...participant,
    enrollmentCount: db.enrollments.filter((item) => item.participantId === participant.id).length,
  }));

  res.status(200).json(result);
});

router.get('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const db = readDb();
  const participant = db.participants.find((item) => item.id === id);

  if (!participant) return res.status(404).json({ message: 'Participante no encontrado.' });
  return res.status(200).json(participant);
});

router.post('/', (req, res) => {
  const errors = validateParticipant(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Datos del participante no válidos.', errors });
  }

  const db = readDb();
  const emailExists = db.participants.some((item) => normalize(item.email) === normalize(req.body.email));
  const codeExists = db.participants.some((item) => normalize(item.code) === normalize(req.body.code));

  if (emailExists || codeExists) {
    return res.status(409).json({
      message: emailExists ? 'El correo ya está registrado.' : 'El código ya está registrado.',
    });
  }

  const participant = {
    id: nextId(db.participants),
    firstName: String(req.body.firstName).trim(),
    lastName: String(req.body.lastName).trim(),
    email: String(req.body.email).trim(),
    code: String(req.body.code).trim(),
    type: req.body.type,
  };

  db.participants.push(participant);
  writeDb(db);
  return res.status(201).json(participant);
});

router.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const errors = validateParticipant(req.body);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Datos del participante no válidos.', errors });
  }

  const db = readDb();
  const index = db.participants.findIndex((item) => item.id === id);
  if (index === -1) return res.status(404).json({ message: 'Participante no encontrado.' });

  const emailExists = db.participants.some(
    (item) => item.id !== id && normalize(item.email) === normalize(req.body.email)
  );
  const codeExists = db.participants.some(
    (item) => item.id !== id && normalize(item.code) === normalize(req.body.code)
  );

  if (emailExists || codeExists) {
    return res.status(409).json({
      message: emailExists ? 'El correo ya está registrado.' : 'El código ya está registrado.',
    });
  }

  const updated = {
    ...db.participants[index],
    firstName: String(req.body.firstName).trim(),
    lastName: String(req.body.lastName).trim(),
    email: String(req.body.email).trim(),
    code: String(req.body.code).trim(),
    type: req.body.type,
  };

  db.participants[index] = updated;
  writeDb(db);
  return res.status(200).json(updated);
});

router.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const db = readDb();
  const exists = db.participants.some((item) => item.id === id);

  if (!exists) return res.status(404).json({ message: 'Participante no encontrado.' });

  db.participants = db.participants.filter((item) => item.id !== id);
  db.enrollments = db.enrollments.filter((item) => item.participantId !== id);
  writeDb(db);
  return res.status(204).send();
});

module.exports = router;
