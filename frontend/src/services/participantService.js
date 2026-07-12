import apiClient from './apiClient';

export async function getParticipants(params = {}) {
  const response = await apiClient.get('/participants', { params });
  return response.data;
}

export async function createParticipant(payload) {
  const response = await apiClient.post('/participants', payload);
  return response.data;
}

export async function updateParticipant(id, payload) {
  const response = await apiClient.put(`/participants/${id}`, payload);
  return response.data;
}

export async function deleteParticipant(id) {
  await apiClient.delete(`/participants/${id}`);
}
