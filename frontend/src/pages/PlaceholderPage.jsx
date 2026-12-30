import { useState } from 'react';
import { BookOpen, Clock, AlertTriangle, Users, Layers } from 'lucide-react';
import StatCard from '../components/StatCard';
import Table from '../components/Table';
import { EmptyState } from '../components/StateFeedback';

const PREVIEW_COLUMNS = [
  { key: 'code', header: 'Code', className: 'font-mono text-xs text-slate-500' },
  { key: 'subject', header: 'Subject', className: 'font-medium text-slate-800' },
  { key: 'status', header: 'Status', align: 'center', render: () => (
      <span className="inline-flex items-center rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-[#EA580C]">
        Pending build
      </span>
    )
  },
];

const PREVIEW_ROWS = [
  { id: 1, code: 'CS501', subject: 'Database Management Systems' },
  { id: 2, code: 'CS502', subject: 'Operating Systems' },
  { id: 3, code: 'CS503', subject: 'Computer Networks' },
];

export default function PlaceholderPage({ title, description, showLayoutPreview = false }) {
  const [tableState, setTableState] = useState('normal'); // normal | loading | empty | error

  return (
    <div className="space-y-6">
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{title}</h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>
            </div>
          </div>

          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
            Layout shell ready
          </span>
        </div>
      </div>

      {showLayoutPreview ? (
        <>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700">
                Reusable StatCard Preview
              </h3>
              <span className="text-xs text-slate-400">Sample placeholder values</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Classes"
                value="—"
                subtitle="Will load on next step"
                icon={BookOpen}
                tone="blue"
                loading={tableState === 'loading'}
              />
              <StatCard
                label="Lectures Today"
                value="—"
                subtitle="Scheduled today"
                icon={Clock}
                tone="green"
                loading={tableState === 'loading'}
              />
              <StatCard
                label="Low Attendance"
                value="—"
                subtitle="Below 75% threshold"
                icon={AlertTriangle}
                tone="orange"
                loading={tableState === 'loading'}
              />
              <StatCard
                label="Total Students"
                value="—"
                subtitle="Enrolled across classes"
                icon={Users}
                tone="red"
                loading={tableState === 'loading'}
              />
            </div>
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-700">
                Reusable Table Component States
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {['normal', 'loading', 'empty', 'error'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTableState(mode)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition ${
                      tableState === mode
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <Table
              columns={PREVIEW_COLUMNS}
              data={tableState === 'empty' ? [] : PREVIEW_ROWS}
              loading={tableState === 'loading'}
              error={
                tableState === 'error'
                  ? 'Sample error state: could not reach the Django API.'
                  : null
              }
              onRetry={() => setTableState('normal')}
              emptyTitle="No subjects yet"
              emptyDescription="This is the reusable empty state shown when no rows match."
            />
          </div>
        </>
      ) : (
        <div className="card">
          <EmptyState
            icon={Layers}
            title="Scheduled for the next step"
            description="Say when you're ready and I will build this page using the shared layout, components, and services."
          />
        </div>
      )}
    </div>
  );
}
