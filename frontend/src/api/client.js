import axios from 'axios';

const api = axios.create({
    baseURL: '/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const ingestInvoice = (data) => api.post('/ingest', data);
export const getCases = (state) => api.get('/cases', { params: { state } });
export const getCaseDetail = (id) => api.get(`/cases/${id}`);
export const logAction = (id, action) => api.post(`/cases/${id}/action`, action);
export const transitionCase = (id, state, reason) => api.post(`/cases/${id}/transition`, { target_state: state, reason });

export default api;
