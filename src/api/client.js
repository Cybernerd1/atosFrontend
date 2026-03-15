/* ========= API CLIENT ========= */
const BASE = 'http://localhost:8000/api';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`);
  return res.json();
}

export const api = {
  getScore:           () => apiFetch('/score/'),
  getTrend:           (days = 7) => apiFetch(`/score/trend?days=${days}`),
  getFindingsSummary: () => apiFetch('/findings/summary'),
  getCriticalFindings:() => apiFetch('/findings/critical'),
  getTopFindings:     (limit = 10) => apiFetch(`/findings/top?limit=${limit}`),
  getFindingsByType:  () => apiFetch('/findings/by-type'),
  chat:               (message) => apiFetch('/chat/', {
    method: 'POST',
    body: JSON.stringify({ message }),
  }),
};
