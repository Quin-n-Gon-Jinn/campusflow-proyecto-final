import apiClient from './apiClient';

export async function getEvents(params = {}) {
  const response = await apiClient.get('/events', { params });
  return response.data;
}

export async function createEvent(payload) {
  const response = await apiClient.post('/events', payload);
  return response.data;
}

export async function updateEvent(id, payload) {
  const response = await apiClient.put(`/events/${id}`, payload);
  return response.data;
}

export async function deleteEvent(id) {
  await apiClient.delete(`/events/${id}`);
}

export async function getEventParticipants(id) {
  const response = await apiClient.get(`/events/${id}/participants`);
  return response.data;
}
