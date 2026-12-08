import axios from 'axios';
import { JOBS_DATA, COMPANIES } from '../data/jobs';

/**
 * Axios client pre-configured for future Node.js / Express + MongoDB backend integration.
 * Replace baseURL via VITE_API_BASE_URL when connecting to live endpoints.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Simulated async fetch for opportunities.
 * Ready to swap `Promise.resolve(...)` with `await apiClient.get('/jobs')`.
 */
export async function fetchOpportunities({ simulateError = false } = {}) {
  await new Promise((resolve) => setTimeout(resolve, 250));
  if (simulateError) {
    throw new Error('Unable to load opportunities right now. Please try again.');
  }
  return JOBS_DATA;
}

export async function fetchOpportunityById(id) {
  await new Promise((resolve) => setTimeout(resolve, 180));
  const match = JOBS_DATA.find((job) => job.id === id);
  if (!match) {
    throw new Error('Opportunity not found.');
  }
  return match;
}

export async function fetchFeaturedCompanies() {
  return COMPANIES;
}
