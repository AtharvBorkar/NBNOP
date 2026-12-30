import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getClasses,
  getSubjects,
  getStudentsByClass,
  submitAttendance,
} from '../services/attendanceService';
import { LECTURE_TIME_SLOTS } from '../data/sampleData';
import { generateQRCode, verifyQRCheckIn } from '../services/qrService';

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(y, m - 1, d));
}

function formatClockTime(isoTimestamp) {
  if (!isoTimestamp) return '';
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(isoTimestamp));
}

export default function MarkAttendancePage() {
  // Reference metadata
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [metaError, setMetaError] = useState('');
  const [metaLoading, setMetaLoading] = useState(true);

  // Lecture selectors
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [timeSlot, setTimeSlot] = useState(LECTURE_TIME_SLOTS[0].value);

  // QR Code check-in state
  const [qrCode, setQrCode] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrError, setQrError] = useState('');
  const [qrCheckInOpen, setQrCheckInOpen] = useState(false);
  const [qrCheckInStudent, setQrCheckInStudent] = useState(null);
  const [qrCheckInResult, setQrCheckInResult] = useState(null);

  // Roster & attendance state
  const [students, setStudents] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState('');
  const [absentIds, setAbsentIds] = useState(() => new Set());
  // Tracks tiles toggled to absent in this session so only user taps animate the stamp
  const [stampedIds, setStampedIds] = useState(() => new Set());

  // Search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'present' | 'absent'

  // Save & confirm dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedReceipt, setSavedReceipt] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Keyboard navigation state
  const [focusedIndex, setFocusedIndex] = useState(0);
  const gridRef = useRef(null);
  const tileRefs = useRef([]);
  const searchInputRef = useRef(null);
  const confirmButtonRef = useRef(null);

  // Load classes and subjects on mount
  const loadMeta = useCallback(async () => {
    setMetaLoading(true);
    setMetaError('');
    try {
      const [classList, subjectList] = await Promise.all([getClasses(), getSubjects()]);
      setClasses(classList);
      setSubjects(subjectList);
      if (classList.length > 0) setSelectedClassId((prev) => prev || classList[0].id);
      if (subjectList.length > 0) setSelectedSubjectId((prev) => prev || subjectList[0].id);
    } catch (err) {
      setMetaError(err.message || 'Could not load class and subject lists.');
    } finally {
      setMetaLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  // Generate QR code when lecture details change
  useEffect(() => {
    async function generateCurrentQR() {
      if (!selectedClassId || !selectedSubjectId || !date || !timeSlot) {
        setQrCode(null);
        return;
      }
      setQrLoading(true);
      setQrError('');
      try {
        const result = await generateQRCode({
          classId: selectedClassId,
          subjectCode: selectedSubjectId,
          date,
          timeSlot,
          sessionId: `session-${Date.now()}`,
        });
        if (result.success) {
          setQrCode(result);
        }
      } catch (err) {
        setQrError(err.message || 'Could not generate QR code.');
      } finally {
        setQrLoading(false);
      }
    }
    generateCurrentQR();
  }, [selectedClassId, selectedSubjectId, date, timeSlot]);

  // Load student roster when class changes
  const loadRoster = useCallback(async (classId) => {
    if (!classId) return;
    setRosterLoading(true);
    setRosterError('');
    setSaveError('');
    setSavedReceipt(null);
    setHasUnsavedChanges(false);
    setSearchQuery('');
    setStatusFilter('all');
    try {
      const list = await getStudentsByClass(classId);
      setStudents(list);
      // All students start as present
      setAbsentIds(new Set());
      setStampedIds(new Set());
      setFocusedIndex(0);
    } catch (err) {
      setStudents([]);
      setRosterError(err.message || 'Could not load student roll numbers.');
    } finally {
      setRosterLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      loadRoster(selectedClassId);
    }
  }, [selectedClassId, loadRoster]);

  // Clear saved receipt banner whenever key lecture fields change
  useEffect(() => {
    setSavedReceipt(null);
  }, [selectedSubjectId, date, timeSlot]);

  // Global keyboard shortcuts: '/' focuses search, 'Escape' closes modal / clears search
  useEffect(() => {
    function handleGlobalKey(e) {
      if (e.key === 'Escape') {
        if (confirmOpen) {
          setConfirmOpen(false);
        } else if (document.activeElement === searchInputRef.current && searchQuery) {
          setSearchQuery('');
        }
        return;
      }
      if (
        e.key === '/' &&
        !confirmOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'SELECT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [confirmOpen, searchQuery]);

  // Focus confirm button when confirmation popup opens
  useEffect(() => {
    if (confirmOpen) {
      confirmButtonRef.current?.focus();
    }
  }, [confirmOpen]);

  const toggleStudent = useCallback((studentId) => {
    setSaveError('');
    setSavedReceipt(null);
    setHasUnsavedChanges(true);

    setAbsentIds((prev) => {
      const next = new Set(prev);
      const markingAbsent = !next.has(studentId);
      if (markingAbsent) {
        next.add(studentId);
        setStampedIds((prevStamped) => {
          const updated = new Set(prevStamped);
          updated.add(studentId);
          return updated;
        });
      } else {
        next.delete(studentId);
      }
      return next;
    });
  }, []);

  function handleMarkAllPresent() {
    if (absentIds.size === 0) return;
    setAbsentIds(new Set());
    setStampedIds(new Set());
    setSavedReceipt(null);
    setSaveError('');
    setHasUnsavedChanges(true);
  }

  // Counts
  const totalCount = students.length;
  const absentCount = absentIds.size;
  const presentCount = totalCount - absentCount;

  // Filtered list for display
  const visibleStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((student) => {
      const isAbsent = absentIds.has(student.id);
      if (statusFilter === 'present' && isAbsent) return false;
      if (statusFilter === 'absent' && !isAbsent) return false;
      if (!q) return true;
      return (
        student.rollNo.toLowerCase().includes(q) ||
        student.fullRollNo.toLowerCase().includes(q) ||
        student.name.toLowerCase().includes(q)
      );
    });
  }, [students, absentIds, searchQuery, statusFilter]);

  // Keep focusedIndex in range when filtering changes
  useEffect(() => {
    if (visibleStudents.length === 0) {
      setFocusedIndex(0);
    } else if (focusedIndex >= visibleStudents.length) {
      setFocusedIndex(visibleStudents.length - 1);
    }
  }, [visibleStudents.length, focusedIndex]);

  // Dynamic column count for exact Up/Down arrow navigation
  function getGridColumnCount() {
    if (!gridRef.current) return 1;
    const style = window.getComputedStyle(gridRef.current);
    const cols = style.gridTemplateColumns.split(' ').filter(Boolean).length;
    return Math.max(1, cols);
  }

  function handleTileKeyDown(e, index, studentId) {
    const total = visibleStudents.length;
    if (total === 0) return;

    const cols = getGridColumnCount();
    let nextIndex = null;

    if (e.key === 'ArrowRight') nextIndex = Math.min(total - 1, index + 1);
    else if (e.key === 'ArrowLeft') nextIndex = Math.max(0, index - 1);
    else if (e.key === 'ArrowDown') nextIndex = Math.min(total - 1, index + cols);
    else if (e.key === 'ArrowUp') nextIndex = Math.max(0, index - cols);
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = total - 1;
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggleStudent(studentId);
      return;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      setFocusedIndex(nextIndex);
      tileRefs.current[nextIndex]?.focus();
    }
  }

  const activeClass = classes.find((c) => c.id === selectedClassId);
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);
  const activeTimeSlot = LECTURE_TIME_SLOTS.find((t) => t.value === timeSlot);

  const absentRollNumbers = useMemo(() => {
    return students.filter((s) => absentIds.has(s.id)).map((s) => s.rollNo);
  }, [students, absentIds]);

  function openConfirmDialog() {
    setSaveError('');
    if (!selectedClassId || !selectedSubjectId || !date || !timeSlot) {
      setSaveError('Select class, subject, date, and lecture time before saving.');
      return;
    }
    if (students.length === 0) return;
    setConfirmOpen(true);
  }

  // Export attendance data as CSV
  function exportAttendanceCSV() {
    const absentRollNumbers = students.filter((s) => absentIds.has(s.id)).map((s) => s.rollNo);
    const csvContent = [
      ['Roll No', 'Name', 'Status'],
      ...students.map((student) => [
        student.rollNo,
        student.shortName,
        absentIds.has(student.id) ? 'Absent' : 'Present',
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`.replace(/"/g, '""'))
      .join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${selectedClassId || 'attendance'}_${date}_ attendance.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleConfirmSave() {
    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        classId: selectedClassId,
        className: activeClass?.name || selectedClassId,
        subjectId: selectedSubjectId,
        subjectCode: activeSubject?.code || '',
        subjectName: activeSubject?.name || selectedSubjectId,
        date,
        time: timeSlot,
        presentCount,
        absentCount,
        absentStudentIds: Array.from(absentIds),
        absentRollNumbers,
        totalStudents: totalCount,
      };
      const result = await submitAttendance(payload);
      setConfirmOpen(false);
      setHasUnsavedChanges(false);
      setSavedReceipt({
        savedAt: result.savedAt,
        presentCount,
        absentCount,
        className: payload.className,
        subjectCode: payload.subjectCode,
        date: payload.date,
        timeLabel: activeTimeSlot?.label || timeSlot,
      });
    } catch (err) {
      setConfirmOpen(false);
      setSaveError(err.message || 'Could not save attendance. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pb-24 sm:pb-20">
      {/* Page Title Row */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b-2 border-[#182A4E]">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#182A4E] sm:text-3xl">
          Mark Attendance
        </h1>
        <p className="text-xs font-medium text-[#4A5E7E]">
          Tap a roll number to stamp Absent &middot; All start Present
        </p>
      </div>

      {/* Metadata Error */}
      {metaError && (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#C8423B] bg-[#FBF1F0] px-4 py-3 text-sm text-[#C8423B]"
        >
          <span>{metaError}</span>
          <button
            type="button"
            onClick={loadMeta}
            className="border border-[#C8423B] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#C8423B] hover:bg-[#C8423B] hover:text-[#FFFFFF]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Register Lecture Header Strip */}
      <section
        aria-label="Lecture details"
        className="mt-4 grid grid-cols-1 border border-[#182A4E] bg-[#FFFFFF] sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="block border-b border-[#C9D8E4] px-3.5 py-2.5 sm:border-r lg:border-b-0">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#4A5E7E]">
            Class
          </span>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            disabled={metaLoading || classes.length === 0}
            className="mt-1 w-full bg-transparent text-sm font-semibold text-[#182A4E] focus:outline-none disabled:text-[#4A5E7E]"
          >
            {classes.length === 0 ? (
              <option value="">{metaLoading ? 'Loading classes...' : 'No classes'}</option>
            ) : (
              classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.totalStudents})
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
            disabled={metaLoading || subjects.length === 0}
            className="mt-1 w-full bg-transparent text-sm font-semibold text-[#182A4E] focus:outline-none disabled:text-[#4A5E7E]"
          >
            {subjects.length === 0 ? (
              <option value="">{metaLoading ? 'Loading subjects...' : 'No subjects'}</option>
            ) : (
              subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))
            )}
          </select>
        </label>

        <label className="block border-b border-[#C9D8E4] px-3.5 py-2.5 sm:border-b-0 sm:border-r">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#4A5E7E]">
            Date
          </span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full bg-transparent text-sm font-semibold tabular-nums text-[#182A4E] focus:outline-none"
          />
        </label>

        <label className="block px-3.5 py-2.5">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#4A5E7E]">
            Time Slot
          </span>
          <select
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="mt-1 w-full bg-transparent text-sm font-semibold tabular-nums text-[#182A4E] focus:outline-none"
          >
            {LECTURE_TIME_SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </label>

        {/* QR Code Generation Section */}
        {selectedClassId && selectedSubjectId && date && timeSlot && (
          <div
            mt-3
            className="mt-3 border-l-4 border-[#1F7A55] p-3 bg-[#EFF6F2] rounded-bl-md rounded-br-md"
          >
            <div className="flex items-start gap-2">
              <span
                className="mt-0.5 flex-shrink-0 text-[13px] font-semibold text-[#1F7A55]"
              >
                QR Check-in
              </span>
              <span
                className="ml-auto text-xs text-[#4A5E7E] line-through"
                >(Students scan to check-in)</span
              >
            </div>
            {qrLoading ? (
              <div className="text-xs text-[#4A5E7E]">
                Generating QR code...
              </div>
            ) : qrError ? (
              <div
                className="mt-2 text-sm text-[#C8423B] border border-[#C8423B] px-3 py-2 rounded"
              >
                <span>{qrError}</span>
              </div>
            ) : !qrCode ? (
              <p className="text-xs text-[#4A5E7E]">Set class/session to generate QR</p>
            ) : (
              <div className="qr-container relative">
                <a
                  href={qrCode.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="qr-preview block aspect-square rounded-md overflow-hidden border border-[#C8423B] bg-[#FFFFFF] hover:opacity-90 transition-opacity"
                >
                  <img
                    src={qrCode.previewUrl}
                    alt={`QR Code for ${selectedClassId}`}
                    className="w-full h-full object-cover"
                  />
                </a>
                <div
                  className="absolute inset-0 flex items-center justify-center text-[#182A4E] text-sm font-medium"
                >
                  Scan QR Code
                </div>
              </div>
            )}
          </div>
        )}

        {/* QR Check-in Confirmation Modal */}
        {qrCheckInOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#182A4E]/50 p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-md border-2 border-[#182A4E] bg-[#F7F9F8]">
              <div className="border-b-2 border-[#182A4E] bg-[#FFFFFF] px-5 py-3.5">
                <h2
                  className="font-heading text-lg font-bold text-[#182A4E]"
                >
                  QR Check-in Confirmation
                </h2>
              </div>

              <div className="px-5 py-4 space-y-3 text-sm">
                <dl className="divide-y divide-[#C9D8E4] border border-[#C9D8E4] bg-[#FFFFFF]">
                  <div className="flex justify-between gap-3 px-3.5 py-2">
                    <dt className="text-[#4A5E7E]">Class</dt>
                    <dd className="font-semibold text-[#182A4E] text-right">
                      {activeClass?.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 px-3.5 py-2">
                    <dt className="text-[#4A5E7E]">Subject</dt>
                    <dd className="font-semibold text-[#182A4E] text-right">
                      {activeSubject?.code} — {activeSubject?.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 px-3.5 py-2">
                    <dt className="text-[#4A5E7E]">Student</dt>
                    <dd className="font-semibold tabular-nums text-right">
                      {qrCheckInStudent
                        ? `${qrCheckInStudent.rollNo} - ${qrCheckInStudent.name}`
                        : 'Select student'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 px-3.5 py-2">
                    <dt className="text-[#4A5E7E]">Check-in Time</dt>
                    <dd className="font-semibold tabular-nums text-right">
                      {qrCheckInResult && qrCheckInResult.checkInTime
                        ? new Date(qrCheckInResult.checkInTime).toLocaleString()
                        : 'Pending...'}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="border border-[#C9D8E4] bg-[#FFFFFF] px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A5E7E]">
                  Check-in Method
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1F7A55]">
                  QR Code Scan · {qrCheckInResult?.method || 'Not recorded'}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[#C9D8E4] bg-[#FFFFFF] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setQrCheckInOpen(false)}
                  disabled={qrCheckInResult && qrCheckInResult.success ? false : true}
                  className="border border-[#182A4E] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#182A4E] hover:bg-[#EDF2F4]"
                >
                  Close
                </button>
                {qrCheckInResult && qrCheckInResult.success ? (
                  <button
                    type="button"
                    onClick={() => setQrCheckInOpen(false)}
                    className="border border-[#1F7A55] bg-[#1F7A55] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55]"
                  >
                    Confirm & Save
                  </button>
                ) : (
                  <span className="text-xs text-[#6B7280]">Waiting for check-in...</span>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Saved receipt notice */}
      {savedReceipt && (
        <div
          role="status"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 border-l-4 border-[#1F7A55] border-y border-r border-y-[#C9D8E4] border-r-[#C9D8E4] bg-[#EFF6F2] px-4 py-2.5 text-sm text-[#182A4E]"
        >
          <span>
            <strong className="font-semibold text-[#1F7A55]">Recorded:</strong>{' '}
            <span className="tabular-nums font-semibold">{savedReceipt.presentCount} present</span>,{' '}
            <span className="tabular-nums font-semibold text-[#C8423B]">
              {savedReceipt.absentCount} absent
            </span>{' '}
            for {savedReceipt.className} ({savedReceipt.subjectCode}) on{' '}
            {formatReadableDate(savedReceipt.date)}, {savedReceipt.timeLabel}.
          </span>
          <span className="text-xs font-medium tabular-nums text-[#4A5E7E]">
            Saved at {formatClockTime(savedReceipt.savedAt)}
          </span>
        </div>
      )}

      {/* Save error notice */}
      {saveError && (
        <div
          role="alert"
          className="mt-3 border-l-4 border-[#C8423B] border-y border-r border-y-[#C9D8E4] border-r-[#C9D8E4] bg-[#FBF1F0] px-4 py-2.5 text-sm text-[#C8423B]"
        >
          {saveError}
        </div>
      )}

      {/* Toolbar: Search, Filter links, Mark all present */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-[260px]">
            <label htmlFor="roll-search" className="sr-only">
              Search by roll number or student name
            </label>
            <input
              ref={searchInputRef}
              id="roll-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search roll no. or name ( / )"
              className="w-full border-b-2 border-[#182A4E] bg-[#FFFFFF] px-3 py-2 text-sm text-[#182A4E] placeholder:text-[#4A5E7E]/75 focus:outline-none focus:border-[#C8423B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-xs font-semibold text-[#4A5E7E] hover:text-[#182A4E]"
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter students"
            className="flex items-center gap-4 text-xs font-semibold uppercase tracking-wider"
          >
            {[
              { id: 'all', label: `All (${totalCount})` },
              { id: 'present', label: `Present (${presentCount})`, tone: 'text-[#1F7A55]' },
              { id: 'absent', label: `Absent (${absentCount})`, tone: 'text-[#C8423B]' },
            ].map((item) => {
              const active = statusFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStatusFilter(item.id)}
                  className={`border-b-2 pb-1 tabular-nums ${
                    active
                      ? 'border-[#182A4E] text-[#182A4E]'
                      : `border-transparent ${item.tone || 'text-[#4A5E7E]'} hover:border-[#C9D8E4]`
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleMarkAllPresent}
          disabled={absentCount === 0 || rosterLoading}
          className="self-start border border-[#1F7A55] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#1F7A55] hover:bg-[#1F7A55] hover:text-[#FFFFFF] disabled:cursor-not-allowed disabled:border-[#C9D8E4] disabled:text-[#4A5E7E]/60 disabled:hover:bg-[#FFFFFF] sm:self-auto"
        >
          Mark all present
        </button>

        {/* Export Data Button */}
        {!saving && students.length > 0 && (
          <button
            type="button"
            onClick={() => exportAttendanceCSV()}
            className="self-start border border-[#182A4E] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#182A4E] hover:bg-[#F0F4F8] sm:px-5 sm:py-2"
            aria-label="Export attendance data as CSV"
          >
            Export CSV
          </button>
        )}

      {/* QR Check-in Banner (visible to students/teacher for session) */}
      {qrCode && !saving && (
        <div
          className="mt-3 flex items-center gap-2 px-2 py-1 bg-[#EFF6F2] rounded text-sm text-[#1F7A55]"
        >
          <span>QR session active — students can scan</span>
        </div>
      )}

      {/* Desktop keyboard hint */}
      <p className="mt-2 hidden text-[11px] text-[#4A5E7E] md:block">
        Keyboard: Arrow keys move between roll numbers &middot; Space or Enter stamps Absent / clears to Present &middot;{' '}
        <kbd className="border border-[#C9D8E4] bg-[#FFFFFF] px-1 font-sans text-[10px]">/</kbd> searches
      </p>

      {/* Main Roll Number Grid */}
      <section aria-label="Roll number attendance sheet" className="mt-3">
        {rosterLoading ? (
          <div className="border border-[#C9D8E4] bg-[#FFFFFF] px-5 py-12 text-center text-sm text-[#4A5E7E]">
            Opening class register sheet...
          </div>
        ) : rosterError ? (
          <div
            role="alert"
            className="border border-[#C8423B] bg-[#FBF1F0] px-5 py-10 text-center"
          >
            <p className="text-sm font-semibold text-[#C8423B]">{rosterError}</p>
            <button
              type="button"
              onClick={() => loadRoster(selectedClassId)}
              className="mt-3 border border-[#C8423B] bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8423B] hover:bg-[#C8423B] hover:text-[#FFFFFF]"
            >
              Retry
            </button>
          </div>
        ) : visibleStudents.length === 0 ? (
          <div className="border border-[#C9D8E4] bg-[#FFFFFF] px-5 py-12 text-center">
            <p className="font-heading text-base font-semibold text-[#182A4E]">
              {searchQuery
                ? `No roll numbers match "${searchQuery}".`
                : statusFilter === 'absent'
                  ? 'No students marked absent.'
                  : 'No students in this view.'}
            </p>
            {(searchQuery || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="mt-3 border border-[#182A4E] bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#182A4E] hover:bg-[#182A4E] hover:text-[#FFFFFF]"
              >
                Show all students
              </button>
            )}
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-2.5 md:grid-cols-8 lg:grid-cols-10"
          >
            {visibleStudents.map((student, index) => {
              const isAbsent = absentIds.has(student.id);
              const shouldAnimateStamp = isAbsent && stampedIds.has(student.id);
              return (
                <button
                  key={student.id}
                  ref={(el) => {
                    tileRefs.current[index] = el;
                  }}
                  type="button"
                  tabIndex={index === focusedIndex ? 0 : -1}
                  aria-pressed={isAbsent}
                  aria-label={`Roll ${student.rollNo}, ${student.name}. ${
                    isAbsent ? 'Marked absent. Press to mark present.' : 'Present. Press to mark absent.'
                  }`}
                  onClick={() => {
                    setFocusedIndex(index);
                    toggleStudent(student.id);
                  }}
                  onFocus={() => setFocusedIndex(index)}
                  onKeyDown={(e) => handleTileKeyDown(e, index, student.id)}
                  className={`relative flex min-h-[82px] flex-col items-start justify-end overflow-hidden border px-2 py-2 text-left select-none sm:min-h-[88px] sm:px-2.5 sm:py-2.5 ${
                    isAbsent
                      ? 'border-[#C8423B] border-[1.5px] bg-[#FBF1F0]'
                      : 'border-[#C9D8E4] bg-[#FFFFFF] hover:border-[#182A4E]'
                  }`}
                >
                  {/* Present ink indicator in top-right corner */}
                  {!isAbsent && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-1.5 text-[11px] font-bold tracking-wider text-[#1F7A55]"
                    >
                      P
                    </span>
                  )}

                  {/* Rubber-stamped red "A" in top-right corner — keeps roll number & name legible */}
                  {isAbsent && (
                    <span
                      key={`stamp-${student.id}-${shouldAnimateStamp ? 'new' : 'static'}`}
                      aria-hidden="true"
                      className={`pointer-events-none absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center border-2 border-[#C8423B] bg-transparent font-heading text-base font-extrabold leading-none text-[#C8423B] sm:h-8 sm:w-8 sm:text-lg ${
                        shouldAnimateStamp ? 'absent-stamp-animate' : 'absent-stamp'
                      }`}
                    >
                      A
                    </span>
                  )}

                  {/* Roll number */}
                  <span
                    className={`font-heading text-2xl font-bold leading-none tabular-nums sm:text-[26px] ${
                      isAbsent ? 'text-[#C8423B]' : 'text-[#182A4E]'
                    }`}
                  >
                    {student.rollNo}
                  </span>

                  {/* Short student name */}
                  <span
                    className={`mt-1 w-full truncate text-[11px] leading-tight ${
                      isAbsent ? 'font-medium text-[#7B3532]' : 'text-[#4A5E7E]'
                    }`}
                  >
                    {student.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Sticky Register Summary & Save Bar */}
      <div
        role="region"
        aria-label="Attendance summary and save bar"
        className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-[#182A4E] bg-[#FFFFFF]"
      >
        <div className="relative pl-6 pr-3 py-3 sm:pl-14 sm:pr-6 lg:pl-20 lg:pr-10">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 w-[1.5px] bg-[#C8423B] sm:left-8 lg:left-12"
          />

          <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold tabular-nums text-[#182A4E] sm:text-base">
                <span className="text-[#1F7A55]">{presentCount} present</span>
                <span className="text-[#182A4E]">, </span>
                <span className="text-[#C8423B]">{absentCount} absent</span>
              </p>
              <p className="hidden text-[11px] text-[#4A5E7E] sm:block">
                {activeClass?.name || 'No class selected'}
                {activeSubject ? ` · ${activeSubject.code}` : ''}
                {hasUnsavedChanges ? ' · Unsaved changes' : savedReceipt ? ' · Saved' : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={openConfirmDialog}
              disabled={rosterLoading || saving || students.length === 0}
              className="shrink-0 border border-[#182A4E] bg-[#182A4E] px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55] disabled:cursor-not-allowed disabled:border-[#C9D8E4] disabled:bg-[#EDF2F4] disabled:text-[#4A5E7E] sm:px-7"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* Confirm Register Slip Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#182A4E]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-save-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setConfirmOpen(false);
          }}
        >
          <div className="w-full max-w-md border-2 border-[#182A4E] bg-[#F7F9F8]">
            <div className="border-b-2 border-[#182A4E] bg-[#FFFFFF] px-5 py-3.5">
              <h2
                id="confirm-save-title"
                className="font-heading text-lg font-bold text-[#182A4E]"
              >
                Confirm Attendance Entry
              </h2>
            </div>

            <div className="px-5 py-4 space-y-3 text-sm">
              <dl className="divide-y divide-[#C9D8E4] border border-[#C9D8E4] bg-[#FFFFFF]">
                <div className="flex justify-between gap-3 px-3.5 py-2">
                  <dt className="text-[#4A5E7E]">Class</dt>
                  <dd className="font-semibold text-[#182A4E] text-right">
                    {activeClass?.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 px-3.5 py-2">
                  <dt className="text-[#4A5E7E]">Subject</dt>
                  <dd className="font-semibold text-[#182A4E] text-right">
                    {activeSubject ? `${activeSubject.code} — ${activeSubject.name}` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 px-3.5 py-2">
                  <dt className="text-[#4A5E7E]">Date &amp; Time</dt>
                  <dd className="font-semibold tabular-nums text-[#182A4E] text-right">
                    {formatReadableDate(date)} · {activeTimeSlot?.label || timeSlot}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 px-3.5 py-2">
                  <dt className="text-[#4A5E7E]">Summary</dt>
                  <dd className="font-semibold tabular-nums text-right">
                    <span className="text-[#1F7A55]">{presentCount} present</span>,{' '}
                    <span className="text-[#C8423B]">{absentCount} absent</span>
                  </dd>
                </div>
              </dl>

              <div className="border border-[#C9D8E4] bg-[#FFFFFF] px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A5E7E]">
                  Absent Roll Numbers
                </p>
                <p className="mt-1 text-sm font-semibold tabular-nums text-[#C8423B]">
                  {absentRollNumbers.length > 0
                    ? absentRollNumbers.join(', ')
                    : 'None — all students present'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#C9D8E4] bg-[#FFFFFF] px-5 py-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={saving}
                className="border border-[#182A4E] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#182A4E] hover:bg-[#EDF2F4]"
              >
                Cancel
              </button>
              <button
                ref={confirmButtonRef}
                type="button"
                onClick={handleConfirmSave}
                disabled={saving}
                className="border border-[#182A4E] bg-[#182A4E] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#FFFFFF] hover:bg-[#1F7A55] hover:border-[#1F7A55] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
