const fs = require('fs');
const os = require('os');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');

const seed = {
  events: [
    {
      id: 1,
      title: 'Evento de prueba',
      description: 'Descripción',
      type: 'Taller',
      date: '2026-07-30',
      time: '10:00',
      location: 'Laboratorio 1',
      capacity: 20,
      status: 'Próximo',
    },
  ],
  participants: [
    {
      id: 1,
      firstName: 'Ana',
      lastName: 'Pérez',
      email: 'ana@continental.edu.pe',
      code: '20260001',
      type: 'Estudiante',
    },
  ],
  enrollments: [{ id: 1, eventId: 1, participantId: 1, registeredAt: '2026-07-10T10:00:00.000Z' }],
};

let tempDir;
let dbFile;

beforeEach(() => {
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'campusflow-test-'));
  dbFile = path.join(tempDir, 'db.json');
  fs.writeFileSync(dbFile, JSON.stringify(seed, null, 2), 'utf8');
  process.env.DB_FILE = dbFile;
});

afterEach(() => {
  delete process.env.DB_FILE;
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test('1. GET /api/events devuelve la lista de eventos con estado 200', async () => {
  const response = await request(app).get('/api/events');

  expect(response.status).toBe(200);
  expect(response.body).toHaveLength(1);
  expect(response.body[0].title).toBe('Evento de prueba');
});

test('2. POST /api/events registra un evento válido con estado 201', async () => {
  const response = await request(app).post('/api/events').send({
    title: 'Conferencia de Datos',
    description: 'Evento académico',
    type: 'Conferencia',
    date: '2026-08-05',
    time: '15:00',
    location: 'Auditorio',
    capacity: 100,
    status: 'Próximo',
  });

  expect(response.status).toBe(201);
  expect(response.body.id).toBe(2);
  expect(response.body.title).toBe('Conferencia de Datos');
});

test('3. POST /api/events rechaza datos incompletos con estado 400', async () => {
  const response = await request(app).post('/api/events').send({ title: '' });

  expect(response.status).toBe(400);
  expect(response.body.message).toBe('Datos del evento no válidos.');
  expect(response.body.errors.title).toBeDefined();
});

test('4. PUT /api/events/:id actualiza un evento existente', async () => {
  const response = await request(app).put('/api/events/1').send({
    ...seed.events[0],
    title: 'Evento actualizado',
    capacity: 25,
  });

  expect(response.status).toBe(200);
  expect(response.body.title).toBe('Evento actualizado');
  expect(response.body.capacity).toBe(25);
});

test('5. DELETE /api/events/:id elimina el evento con estado 204', async () => {
  const response = await request(app).delete('/api/events/1');

  expect(response.status).toBe(204);
  const saved = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
  expect(saved.events).toHaveLength(0);
  expect(saved.enrollments).toHaveLength(0);
});

test('6. POST /api/enrollments evita una inscripción duplicada con estado 409', async () => {
  const response = await request(app)
    .post('/api/enrollments')
    .send({ eventId: 1, participantId: 1 });

  expect(response.status).toBe(409);
  expect(response.body.message).toBe('El participante ya está inscrito en este evento.');
});
