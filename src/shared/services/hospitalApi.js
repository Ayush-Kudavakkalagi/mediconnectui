const API_BASE_URL = 'http://localhost:5555';

export const fetchHospitalVacancies = async (email) => {
  if (!email) return [];
  const response = await fetch(
    `${API_BASE_URL}/vacanciesFind?email=${encodeURIComponent(email)}`
  );
  if (response.status === 404) {
    return [];
  }
  if (!response.ok) {
    throw new Error('Failed to fetch hospital vacancies');
  }
  return response.json();
};

export const createHospitalVacancy = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/vacancies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to create vacancy');
  }
  return response.json();
};

export const deleteHospitalVacancy = async (vacancyId) => {
  const response = await fetch(`${API_BASE_URL}/vacancyDelete/${vacancyId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete vacancy');
  }
  return response.json();
};
