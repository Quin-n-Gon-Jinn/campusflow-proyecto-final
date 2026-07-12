import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import EventForm from '../components/EventForm';
import EventsPage from '../pages/EventsPage';
import { getEvents } from '../services/eventService';

vi.mock('../services/eventService', () => ({
  getEvents: vi.fn(),
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  deleteEvent: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Pruebas frontend de CampusFlow', () => {
  test('1. StatCard muestra el título, el valor y el texto auxiliar', () => {
    render(<StatCard title="Eventos" value={5} helper="Registrados" />);

    expect(screen.getByText('Eventos')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Registrados')).toBeInTheDocument();
  });

  test('2. EmptyState informa cuando no existen registros', () => {
    render(<EmptyState title="No hay eventos" message="Registre el primero." />);

    expect(screen.getByRole('heading', { name: 'No hay eventos' })).toBeInTheDocument();
    expect(screen.getByText('Registre el primero.')).toBeInTheDocument();
  });

  test('3. EventForm valida los campos obligatorios antes de enviar', async () => {
    const onSubmit = vi.fn();
    render(<EventForm onSubmit={onSubmit} onCancel={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Registrar evento' }));

    expect(await screen.findByText('Ingrese el título del evento.')).toBeInTheDocument();
    expect(screen.getByText('Seleccione una fecha.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('4. EventForm envía los datos cuando el formulario es válido', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EventForm onSubmit={onSubmit} onCancel={() => {}} />);

    fireEvent.change(screen.getByLabelText('Título *'), { target: { value: 'Taller de React' } });
    fireEvent.change(screen.getByLabelText('Fecha *'), { target: { value: '2026-08-10' } });
    fireEvent.change(screen.getByLabelText('Hora *'), { target: { value: '10:30' } });
    fireEvent.change(screen.getByLabelText('Lugar *'), { target: { value: 'Laboratorio 5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar evento' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      title: 'Taller de React',
      date: '2026-08-10',
      time: '10:30',
      location: 'Laboratorio 5',
    });
  });

  test('5. EventsPage obtiene eventos de la API y permite buscarlos', async () => {
    getEvents.mockResolvedValue([
      {
        id: 1,
        title: 'Conferencia de IA',
        description: 'Inteligencia artificial',
        type: 'Conferencia',
        date: '2026-08-20',
        time: '09:00',
        location: 'Auditorio',
        capacity: 100,
        enrolledCount: 2,
        status: 'Próximo',
      },
      {
        id: 2,
        title: 'Taller de React',
        description: 'Componentes',
        type: 'Taller',
        date: '2026-08-21',
        time: '15:00',
        location: 'Laboratorio',
        capacity: 30,
        enrolledCount: 1,
        status: 'Próximo',
      },
    ]);

    render(<EventsPage />);

    expect(await screen.findByText('Conferencia de IA')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Buscar por título, lugar o descripción'), {
      target: { value: 'React' },
    });

    expect(screen.getByText('Taller de React')).toBeInTheDocument();
    expect(screen.queryByText('Conferencia de IA')).not.toBeInTheDocument();
  });

  test('6. EventsPage muestra un mensaje cuando la API falla', async () => {
    getEvents.mockRejectedValue(new Error('No se pudo conectar con el servidor.'));

    render(<EventsPage />);

    expect(await screen.findByText('No se pudo conectar con el servidor.')).toBeInTheDocument();
  });
});
