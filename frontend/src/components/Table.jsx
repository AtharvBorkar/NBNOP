import { EmptyState, ErrorState } from './StateFeedback';

/**
 * Reusable Table component with built-in loading, empty, and error states.
 *
 * columns: Array<{
 *   key: string,
 *   header: string,
 *   align?: 'left' | 'center' | 'right',
 *   className?: string,
 *   headerClassName?: string,
 *   render?: (row, rowIndex) => ReactNode
 * }>
 */
export default function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  loading = false,
  error = null,
  onRetry = null,
  emptyTitle = 'No data available',
  emptyDescription = 'Try adjusting your filters or check back later.',
  emptyIcon,
  emptyAction,
  getRowClassName,
  onRowClick,
  skeletonRows = 5,
  className = '',
}) {
  const alignClass = (align) => {
    if (align === 'center') return 'text-center';
    if (align === 'right') return 'text-right';
    return 'text-left';
  };

  if (error) {
    return (
      <div className={`card overflow-hidden ${className}`}>
        <ErrorState message={error} onRetry={onRetry} />
      </div>
    );
  }

  return (
    <div className={`card overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`whitespace-nowrap px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 ${alignClass(col.align)} ${col.headerClassName || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} className="animate-pulse">
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-4">
                      <div
                        className={`h-4 rounded bg-slate-200/80 ${
                          col.align === 'center'
                            ? 'mx-auto w-16'
                            : col.align === 'right'
                              ? 'ml-auto w-14'
                              : 'w-28'
                        }`}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)}>
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                  />
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => {
                const keyValue =
                  typeof rowKey === 'function' ? rowKey(row, rowIndex) : row[rowKey] ?? rowIndex;
                const customRowClass = getRowClassName ? getRowClassName(row, rowIndex) : '';
                return (
                  <tr
                    key={keyValue}
                    onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
                    className={`transition-colors ${
                      onRowClick ? 'cursor-pointer' : ''
                    } ${customRowClass || 'hover:bg-slate-50/80'}`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`whitespace-nowrap px-5 py-3.5 text-slate-700 ${alignClass(col.align)} ${col.className || ''}`}
                      >
                        {col.render ? col.render(row, rowIndex) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
