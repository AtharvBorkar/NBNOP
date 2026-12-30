const TONE_STYLES = {
  blue: {
    iconBg: 'bg-blue-50 text-[#2563EB]',
    badge: 'bg-blue-50 text-[#2563EB]',
    bar: 'bg-[#2563EB]',
  },
  green: {
    iconBg: 'bg-green-50 text-[#16A34A]',
    badge: 'bg-green-50 text-[#16A34A]',
    bar: 'bg-[#16A34A]',
  },
  red: {
    iconBg: 'bg-red-50 text-[#DC2626]',
    badge: 'bg-red-50 text-[#DC2626]',
    bar: 'bg-[#DC2626]',
  },
  orange: {
    iconBg: 'bg-orange-50 text-[#EA580C]',
    badge: 'bg-orange-50 text-[#EA580C]',
    bar: 'bg-[#EA580C]',
  },
};

export default function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  badge,
  loading = false,
  className = '',
}) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.blue;

  if (loading) {
    return (
      <div className={`card p-5 animate-pulse ${className}`}>
        <div className="flex items-start justify-between">
          <div className="space-y-3 flex-1">
            <div className="h-3.5 w-24 rounded bg-slate-200" />
            <div className="h-8 w-20 rounded bg-slate-200" />
            <div className="h-3 w-32 rounded bg-slate-100" />
          </div>
          <div className="h-11 w-11 rounded-xl bg-slate-200 shrink-0" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`card p-5 transition-shadow duration-200 hover:shadow-[0_4px_20px_rgba(15,23,42,0.08)] ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {badge && (
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles.badge}`}
              >
                {badge}
              </span>
            )}
            {subtitle && (
              <span className="text-xs text-slate-500">{subtitle}</span>
            )}
          </div>
        </div>

        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
