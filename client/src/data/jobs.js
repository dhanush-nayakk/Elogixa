import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || '';

export const fetchJobs = async () => {
    const { data } = await axios.get(`${API_BASE_URL}/api/jobs`);
    if (!Array.isArray(data)) throw new Error('Unexpected jobs response');
    return data;
};
