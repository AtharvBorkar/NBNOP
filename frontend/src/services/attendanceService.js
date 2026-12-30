import { api, USE_MOCK_DATA, simulateDelay } from './api';
import { SAMPLE_CLASSES, SAMPLE_SUBJECTS } from '../data/sampleData';

/**
 * Attendance API service placeholder.
 * Each page (Teacher Dashboard, Mark Attendance, Report, Student Dashboard)
 * will add its data calls here so connecting Django (attendance / core) later
 * only requires updating endpoints in src/services/.
 */

export async function getClasses() {
  if (USE_MOCK_DATA) {
    await simulateDelay(300);
    return SAMPLE_CLASSES;
  }
  const { data } = await api.get('/classes/');
  return data;
}

export async function getSubjects() {
  if (USE_MOCK_DATA) {
    await simulateDelay(300);
    return SAMPLE_SUBJECTS;
  }
  const { data } = await api.get('/subjects/');
  return data;
}
