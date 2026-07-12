import apiClient from './apiClient';

export async function getEnrollments(params = {}) {
  const response = await apiClient.get('/enrollments', { params });
  return response.data;
}

export async function createEnrollment(payload) {
  const response = await apiClient.post('/enrollments', payload);
  return response.data;
}

export async function deleteEnrollment(id) {
  await apiClient.delete(`/enrollments/${id}`);
}
