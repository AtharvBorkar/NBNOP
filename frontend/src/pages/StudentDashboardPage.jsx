import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getClasses, getAttendanceHistory, submitExcuse, sendEmailNotification } from '../services/attendanceService';
import { useAuth } from '../context/AuthContext';
import { LECTURE_TIME_SLOTS } from '../data/sampleData';

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Helper to format date for display
function formatDateDisplay(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(y, m - 1, d));
}

// Handle excuse submission
function submitExcuseHandler() {
  if (!selectedClassId || !selectedSubjectId || !selectedDate) {
    setExcuseError('Please select class, subject, and date first.');
    return;
  }
  if (!excuseReason.trim()) {
    setExcuseError('Please enter a reason for absence.');
    return;
  }
  setSubmittingExcuse(true);
  setExcuseError('');
  submitExcuse({
    classId: selectedClassId,
    subjectId: selectedSubjectId,
    date: selectedDate,
    reason: excuseReason.trim(),
    studentId: user?.id,
  })
    .then((result) => {
      setExcuseOpen(false);
      setExcuseReason('');
      setLoadingExcuse(false);
      // Refresh attendance data
      loadAttendanceHistory(selectedClassId, selectedSubjectId, dateRange.start, dateRange.end);
    })
    .catch((err) => {
      setExcuseError(
        err.message || 'Could not submit excuse. Please try again.'
      );
      setSubmittingExcuse(false);
    });
}

// Send email notification for low attendance
function sendLowAttendanceNotification() {
  if (!selectedClassId || !attendanceData) return;

  const attendanceRate = calculateAttendanceRate();
  const threshold = 75; // 75% attendance threshold

  if (attendanceRate < threshold) {
    sendEmailNotification({
      to: user?.email || '',
      subject: 'Attendance Alert: Low Attendance Detected',
      body: `Dear ${user?.name || 'Student'},\n\nYour attendance rate is ${attendanceRate}% for the selected period, which is below the ${threshold}% threshold.\n\nPlease meet with your instructor to discuss this.\n\nBest regards,\nAttendance System`
    });
  }
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Excuse submission state
  const [excuseOpen, setExcuseOpen] = useState(false);
  const [excuseReason, setExcuseReason] = useState('');
  const [loadingExcuse, setLoadingExcuse] = useState(false);
  const [excuseError, setExcuseError] = useState('');
  const [submittingExcuse, setSubmittingExcuse] = useState(false);
  const excuseButtonRef = useRef(null);

  // Absence tracking for current selection
  const [selectedDate, setSelectedDate] = useState(
    dateRange.start || new Date().toISOString().split('T')[0]
  );

  // Load classes on mount
  const loadClasses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const classList = await getClasses();
      setClasses(classList);
      if (classList.length > 0) setSelectedClassId(classList[0].id);
    } catch (err) {
      setError(err.message || 'Could not load classes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  // Load subjects when class changes
  const loadSubjects = useCallback(async (classId) => {
    if (!classId) return;
    setLoading(true);
    setError('');
    try {
      const subjectList = await getAttendanceHistory(classId, '', ''); // placeholder
      setSubjects(subjectList);
      if (subjectList.length > 0) setSelectedSubjectId(subjectList[0].id);
    } catch (err) {
      setError(err.message || 'Could not load subjects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      loadSubjects(selectedClassId);
    }
  }, [selectedClassId, loadSubjects]);

  // Load attendance history
  const loadAttendanceHistory = useCallback(async (classId, subjectId, startDate, endDate) => {
    setLoading(true);
    setError('');
    try {
      const history = await getAttendanceHistory(classId, subjectId, startDate, endDate);
      setAttendanceData(history);
    } catch (err) {
      setError(err.message || 'Could not load attendance history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Default: show last 30 days
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - 30);
    const startISO = start.toISOString().split('T')[0];
    const endISO = today.toISOString().split('T')[0];

    if (selectedClassId && selectedSubjectId) {
      loadAttendanceHistory(selectedClassId, selectedSubjectId, startISO, endISO);
      setSelectedDate(startISO);
    }
  }, [selectedClassId, selectedSubjectId, loadAttendanceHistory]);

  if (loading) {
    return (
      <div className="pb-24 sm:pb-20">
        <div className="flex flex-col items-center justify-center h-96 border border-[#C9D8E4] bg-[#FFFFFF] text-[#4A5E7E]">
          <span className="text-4xl mb-4">Loading Attendance Data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pb-24 sm:pb-20">
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#C8423B] bg-[#FBF1F0] px-4 py-3 text-sm text-[#C8423B]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadClasses}
            className="border border-[#C8423B] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#C8423B] hover:bg-[#C8423B] hover:text-[#FFFFFF]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!selectedClassId || !selectedSubjectId || !attendanceData) {
    return (
      <div className="pb-24 sm:pb-20">
        <div className="border border-[#C9D8E4] bg-[#FFFFFF] px-5 py-12 text-center text-sm text-[#4A5E7E]">
          <p>Select a class and subject from the dropdowns to view attendance history.</p>
          {(selectedClassId && !selectedSubjectId) && (
            <p className="mt-2">No subjects available for this class yet.</p>
          )}
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalRecords = attendanceData?.length || 0;
  const presentCount = attendanceData?.filter((r) => r.status === 'present').length || 0;
  const absentCount = attendanceData?.filter((r) => r.status === 'absent').length || 0;
  const attendancePercentage = totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(2) : 0;

  // Calculate attendance rate (for notifications)
  const calculateAttendanceRate = () => {
    if (totalRecords === 0) return 0;
    return ((presentCount / totalRecords) * 100).toFixed(2);
  };

  // Get student info from attendance records
  const studentRecords = attendanceData?.map((record) => ({
    rollNo: record.rollNo,
    fullRollNo: record.fullRollNo,
    name: record.name,
    shortName: record.shortName || record.name.split(' ')[0],
    status: record.status,
    date: record.date,
    time: record.time,
  })) || [];

  // Sort by date (newest first)
  const sortedRecords = studentRecords.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Calculate per-statistics
  const studentStats = useMemo(() => {
    const stats = {};
    studentRecords.forEach((record) => {
      const key = record.rollNo;
      if (!stats[key]) {
        stats[key] = { present: 0, absent: 0, total: 0 };
      }
      stats[key].total++;
      if (record.status === 'present') stats[key].present++;
      else stats[key].absent++;
    });
    return stats;
  }, [studentRecords]);

  // Get unique dates for the timeline
  const uniqueDates = useMemo(() => {
    const dates = new Set();
    studentRecords.forEach((r) => dates.add(r.date));
    return [...dates].sort((a, b) => new Date(b).getTime() - new Date(a)).slice(0, 30);
  }, [studentRecords]);

  return (
    <div className="pb-24 sm:pb-20">
      {/* Page Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b-2 border-[#182A4E]">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#182A4E] sm:text-3xl">
          My Attendance
        </h1>
        <p className="text-xs font-medium text-[#4A5E7E]">
          Track your attendance across all subjects
        </p>
      </div>

      {/* Statistics Cards Row */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div
          className="border border-[#182A4E] bg-[#FFFFFF] p-4 rounded-lg text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#4A5E7E]">Present</p>
          <p className="text-3xl font-bold font-heading text-[#1F7A55]">{presentCount}</p>
        </div>
        <div
          className="border border-[#182A4E] bg-[#FFFFFF] p-4 rounded-lg text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#4A5E7E]">Absent</p>
          <p className="text-3xl font-bold font-heading text-[#C8423B]">{absentCount}</p>
        </div>
        <div
          className="border border-[#182A4E] bg-[#FFFFFF] p-4 rounded-lg text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#4A5E7E]">Attendance %</p>
          <p className="text-3xl font-bold font-heading text-[#182A4E]">{attendancePercentage}%</p>
        </div>
        <div
          className="border border-[#182A4E] bg-[#FFFFFF] p-4 rounded-lg text-center"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#4A5E7E]">Total Classes</p>
          <p className="text-3xl font-bold font-heading text-[#182A4E]">{totalRecords}</p>
        </div>
      </div>

      {/* Class & Subject Selector */}
      <section
        aria-label="Class and subject selection"
        mt-4
        className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <label className="block border-b border-[#C9D8E4] px-3.5 py-2.5 sm:border-r lg:border-b-0">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#4A5E7E]">
            Class
          </span>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            disabled={loading}
            className="mt-1 w-full bg-transparent text-sm font-semibold text-[#182A4E] focus:outline-none disabled:text-[#4A5E7E]"
          >
            {classes.length === 0 ? (
              <option value="">{loading ? 'Loading classes...' : 'No classes'}</option>
            ) : (
              classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.totalStudents} students)
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block border-b border-[#C9D8E4] px-3.5 py-2.5 lg:border-b-0 lg:border-r">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#4A5E7E]">
            Subject
          </span>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            disabled={loading || !selectedClassId}
            className="mt-1 w-full bg-transparent text-sm font-semibold text-[#182A4E] focus:outline-none disabled:text-[#4A5E7E]"
          >
            {subjects.length === 0 ? (
              <option value="">{loading ? 'Loading subjects...' : 'No subjects'}</option>
            ) : (
              subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block px-3.5 py-2.5">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#4A5E7E]">
            Date Range
          </span>
          <div className="flex gap-2">
            <input
              type="date"
              value={dateRange.start || ''}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="mt-1 w-full bg-transparent text-sm font-semibold tabular-nums text-[#182A4E] focus:outline-none"
            />
            <span className="text-[11px] text-[#4A5E7E] sm:inline-flex">to</span>
            <input
              type="date"
              value={dateRange.end || ''}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="mt-1 w-full bg-transparent text-sm font-semibold tabular-nums text-[#182A4E] focus:outline-none"
            />
          </div>
        </label>

        <button
          onClick={() => loadAttendanceHistory(selectedClassId, selectedSubjectId, dateRange.start, dateRange.end)}
          disabled={loading}
          className="self-start border border-[#182A4E] bg-[#182A4E] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55] disabled:cursor-not-allowed disabled:border-[#C9D8E4] disabled:bg-[#EDF2F4] disabled:text-[#4A5E7E]/60 sm:px-7"
        >
          Apply Filter
        </button>

        {/* Email Notification Button */}
        {user?.role === 'student' && attendanceData && (
          <button
            onClick={() => sendLowAttendanceNotification()}
            disabled={loading}
            className="self-start border border-[#1F7A55] bg-[#1F7A55] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55] disabled:cursor-not-allowed disabled:border-[#C9D8E4] disabled:bg-[#EDF2F4] disabled:text-[#4A5E7E]/60 sm:px-7 mt-2"
            title="Send email notification if attendance is below 75%"
          >
            Notify Me
          </button>
        )}
      </section>

      {/* Attendance Timeline */}
      {attendanceData && (
        <section
          aria-label="Attendance timeline"
          mt-4
          className="overflow-x-auto"
        >
          <div className="min-w-max divide-y divide-[#C9D8E4]">

            {/* Table Header */}
            <div className="grid grid-cols-6 sm:grid-cols-12 lg:grid-cols-14 gap-2 py-2 px-3 text-xs font-semibold uppercase tracking-wider text-[#4A5E7E] bg-[#F7F9F8]">
              <div className="col-span-1">Roll</div>
              <div className="col-span-2">Name</div>
              {uniqueDates.map((d) => (
                <div key={d} className="col-span-1">
                  {new Date(d).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </div>
              ))}
              <div className="col-span-1 text-right">Overall</div>
            </div>

            {/* Student Rows */}
            {sortedRecords.map((student, sIndex) => {
              const stats = studentStats[student.id] || { present: 0, absent: 0, total: 0 };
              const attendanceRate = stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(2) : 0;

              return (
                <div
                  key={student.id}
                  className="grid grid-cols-6 sm:grid-cols-12 lg:grid-cols-14 gap-2 py-3 px-3 border-t border-[#C9D8E4]"
                >
                  <div className="col-span-1">
                    <span
                      className={`font-heading text-2xl font-bold tabular-nums ${
                        stats.absent > stats.present ? 'text-[#C8423B]' : 'text-[#182A4E]'
                      }`}
                    >
                      {student.rollNo}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span
                      className={`font-medium text-[#182A4E] sm:text-base truncate`}
                    >
                      {student.shortName}
                    </span>
                  </div>
                  {uniqueDates.map((d) => {
                    const record = studentRecords.find(
                      (r) => r.rollNo === student.rollNo && r.date === d
                    );
                    return (
                      <div
                        key={d}
                        className={`col-span-1 ${
                          record && record.status === 'present' ? 'bg-[#EFF6F2]' : 'bg-[#FFFFFF]'
                        }`}
                      >
                        {record && record.status
                          ? record.status === 'present'
                            ? <span className="text-[11px] font-bold text-[#1F7A55]">P</span>
                            : <span className="text-[11px] font-bold text-[#C8423B]">A</span>
                          : <span className="text-[10px] text-[#6B7280]">—</span>}
                      </div>
                    );
                  })}
                  <div
                    className="col-span-1 text-right font-medium text-sm"
                  >
                    {attendanceRate}%
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Attendance Trends Info */}
      {!uniqueDates.length === 0 && (
        <p className="mt-4 text-xs text-[#4A5E7E] center-text">
          No attendance records found for the selected date range.
        </p>
      )}

      {/* Excuse Submission Section (Students Only) */}
      {user?.role === 'student' && attendanceData && (
        <section
          aria-label="Submit absence excuse"
          mt-4
          className="border-t border-[#C9D8E4] pt-4"
        >
          <h2 className="font-heading text-lg font-bold text-[#182A4E] mb-3">
            Submit Absence Excuse
          </h2>
          {loadingExcuse ? (
            <p className="text-sm text-[#4A5E7E]">Submitting excuse...</p>
          ) : excuseError ? (
            <div
              role="alert"
              className="mt-2 border border-[#C8423B] bg-[#FBF1F0] px-3 py-2 text-sm text-[#C8423B]"
            >
              {excuseError}
            </div>
          ) : (
            <div className="space-y-3">
              <label htmlFor="excuse-reason" className="block text-sm font-medium text-[#182A4E]">
                Reason for Absence
              </label>
              <textarea
                id="excuse-reason"
                rows={3}
                placeholder="Enter reason for absence (e.g., illness, family emergency)..."
                className="mt-1 block w-full rounded border border-[#C9D8E4] bg-[#FFFFFF] px-3 py-2 text-sm text-[#182A4E] focus:outline-none focus:border-[#182A4E] resize-y"
                required
              ></textarea>
              <div className="flex gap-2">
                <button
                  onClick={() => submitExcuseHandler()}
                  disabled={!excuseReason.trim()}
                  className="flex-1 border border-[#182A4E] bg-[#182A4E] px-4 py-2 text-sm font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55]"
                >
                  Submit Excuse
                </button>
                <button
                  type="button"
                  onClick={() => setExcuseOpen(false)}
                  className="border border-[#C9D8E4] bg-[#FFFFFF] px-4 py-2 text-sm text-[#4A5E7E] hover:bg-[#F0F4F8]"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Excuse Submission Modal */}
      {excuseOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#182A4E]/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg border-2 border-[#182A4E] bg-[#F7F9F8]">
            <div className="border-b-2 border-[#182A4E] bg-[#FFFFFF] px-5 py-3.5">
              <h2 className="font-heading text-lg font-bold text-[#182A4E]">
                Submit Absence Excuse
              </h2>
            </div>
            <div className="px-5 py-4 space-y-3">
              <dl className="divide-y divide-[#C9D8E4] border border-[#C9D8E4] bg-[#FFFFFF]">
                <div className="flex justify-between gap-3 px-3.5 py-2">
                  <dt className="text-[#4A5E7E]">Class</dt>
                  <dd className="font-semibold text-[#182A4E] text-right">
                    {activeClass?.name || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 px-3.5 py-2">
                  <dt className="text-[#4A5E7E]">Subject</dt>
                  <dd className="font-semibold text-[#182A4E] text-right">
                    {activeSubject?.code || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 px-3.5 py-2">
                  <dt className="text-[#4A5E7E]">Date</dt>
                  <dd className="font-semibold tabular-nums text-[#182A4E] text-right">
                    {formatReadableDate(selectedDate) || '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border border-[#C9D8E4] bg-[#FFFFFF] px-5 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A5E7E]">
                Excuse Reason
              </p>
              <p className="mt-1 text-sm font-normal text-[#182A4E]">
                {excuseReason.substring(0, 50)}{excuseReason.length > 50 ? '...' : ''}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#C9D8E4] bg-[#FFFFFF] px-5 py-3">
              <button
                type="button"
                onClick={() => setExcuseOpen(false)}
                className="border border-[#182A4E] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold uppercase tracking-wider text-[#182A4E] hover:bg-[#EDF2F4]"
              >
                Cancel
              </button>
              <button
                ref={excuseButtonRef}
                type="button"
                onClick={() => submitExcuseHandler()}
                disabled={submittingExcuse}
                className="border border-[#182A4E] bg-[#182A4E] px-4 py-2 text-sm font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55] disabled:opacity-60"
              >
                {submittingExcuse ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}