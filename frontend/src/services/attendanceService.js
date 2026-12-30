import { api, USE_MOCK_DATA, simulateDelay } from './api';
import {
  SAMPLE_CLASSES,
  SAMPLE_SUBJECTS,
  SAMPLE_STUDENTS_BY_CLASS,
} from '../data/sampleData';

/**
 * Attendance API service for Django backend (project: "attendance", app: "core").
 * Expected endpoints when USE_MOCK_DATA is false:
 *   GET  /api/classes/
 *   GET  /api/subjects/
 *   GET  /api/classes/:classId/students/
 *   POST /api/attendance/mark/
 */

export async function getClasses() {
  if (USE_MOCK_DATA) {
    await simulateDelay(120);
    return SAMPLE_CLASSES;
  }
  const { data } = await api.get('/classes/');
  return data;
}

export async function getSubjects() {
  if (USE_MOCK_DATA) {
    await simulateDelay(120);
    return SAMPLE_SUBJECTS;
  }
  const { data } = await api.get('/subjects/');
  return data;
}

export async function getStudentsByClass(classId) {
  if (USE_MOCK_DATA) {
    await simulateDelay(160);
    const list = SAMPLE_STUDENTS_BY_CLASS[classId];
    if (!list) {
      throw new Error('Could not find a student roster for this class.');
    }
    return list;
  }
  const { data } = await api.get(`/classes/${classId}/students/`);
  return data;
}

export async function submitAttendance(payload) {
  if (USE_MOCK_DATA) {
    await simulateDelay(260);
    const savedAt = new Date().toISOString();
    try {
      const storageKey = 'attendx_saved_sessions';
      const existing = JSON.parse(localStorage.getItem(storageKey) || '[]');
      const next = [{ ...payload, id: `sess-${Date.now()}`, savedAt }, ...existing];
      localStorage.setItem(storageKey, JSON.stringify(next.slice(0, 50)));
    } catch {
      // Ignore storage quota errors in mock mode
    }
    return { ok: true, savedAt, ...payload };
  }
  const { data } = await api.post('/attendance/mark/', payload);
  return data;
}
