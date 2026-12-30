import { v4 as uuidv4 } from 'uuid';

/**
 * QR Code Check-in Service for Attendance System
 *
 * This service integrates with the existing attendance marking flow.
 * When USE_MOCK_DATA is enabled, it simulates QR code generation and verification.
 * When disabled, it would call real Django REST endpoints.
 */

// Mock data flag - same as other services
const USE_MOCK_DATA = typeof import.meta.env !== 'undefined' &&
                     import.meta.env.VITE_USE_MOCK_DATA !== 'false';

/**
 * Generate a QR code data URL for a class session
 *
 * @param {Object} options - QR code generation options
 * @param {string} options.classId - Class identifier
 * @param {string} options.subjectCode - Subject code (e.g., 'CS501')
 * @param {string} options.date - Date in YYYY-MM-DD format
 * @param {string} options.timeSlot - Time slot value (e.g., '09:00')
 * @param {string} options.sessionId - Unique session identifier
 * @returns {Promise<Object>} - QR code data and session info
 */
export async function generateQRCode({
  classId,
  subjectCode,
  date,
  timeSlot,
  sessionId,
}) {
  if (USE_MOCK_DATA) {
    await simulateDelay(800);
    // Generate a mock QR code token
    const qrToken = `qr-${uuidv4()}`;
    const checkInUrl = `/api/attendance/checkin?token=${qrToken}`;

    // Create a data URL with embedded data (simplified QR code representation)
    const qrData = {
      classId,
      subjectCode,
      date,
      timeSlot,
      qrToken,
      checkInUrl,
      studentName: null, // Will be filled on check-in
    };

    // In a real implementation, this would be a proper data URL
    // For now, we return the data structure that can be passed to a QR code generator
    return {
      success: true,
      qrToken,
      checkInUrl,
      qrCodeData: qrData,
      previewUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(JSON.stringify(qrData))}`,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes validity
    };
  }

  // Real API call - will work when Django backend is configured
  const { data } = await api.post('/api/attendance/qr-generate/', {
    classId,
    subjectCode,
    date,
    timeSlot,
    sessionId,
  });
  return data;
}

/**
 * Verify and record a QR code check-in
 *
 * @param {string} qrToken - The QR code token from the generated QR
 * @param {string} studentId - Student ID who is checking in
 * @returns {Promise<Object>} - Check-in result
 */
export async function verifyQRCheckIn(qrToken, studentId) {
  if (USE_MOCK_DATA) {
    await simulateDelay(500);
    // Mock: simulate successful check-in
    const checkInTime = new Date().toISOString();
    return {
      success: true,
      checkInTime,
      studentId,
      qrToken,
      method: 'qr_code',
      message: 'Check-in recorded successfully via QR code',
    };
  }

  // Real API call
  const { data } = await api.post('/api/attendance/qr-verify/', {
    qrToken,
    studentId,
  });
  return data;
}

/**
 * Get student's personal QR code for instructor scanning
 *
 * @param {string} studentId - Student identifier
 * @returns {Promise<Object>} - Personal QR code data
 */
export async function getStudentQRCode(studentId) {
  if (USE_MOCK_DATA) {
    await simulateDelay(300);
    const qrToken = `student-qr-${studentId}-${Date.now()}`;
    return {
      success: true,
      qrToken,
      qrImageUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=student-checkin-${studentId}`,
      studentId,
    };
  }

  const { data } = await api.get(`/api/students/${studentId}/qr-code/`);
  return data;
}

/**
 * Simulate delay for mock mode (matches other services)
 */
const simulateDelay = (ms = 450) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export { USE_MOCK_DATA };